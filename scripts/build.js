// Copies the unpacked extension into dist/extension/, ready for "Load unpacked", and zips
// the same files into dist/cloakscan-<version>.zip with manifest.json at the root, ready for
// the Chrome Web Store. Then does the same for Firefox: dist/firefox/ and
// dist/cloakscan-firefox-<version>.zip, the same files with Gecko settings added to the
// manifest. Fails if the manifest isn't valid MV3 JSON.
import { cpSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { crc32, deflateRawSync } from "node:zlib";

const manifest = JSON.parse(readFileSync("src/extension/manifest.json", "utf8"));
if (manifest.manifest_version !== 3) {
  throw new Error(`manifest_version is ${manifest.manifest_version}, expected 3`);
}

// A plain deflate zip, written by hand so the build needs no dependency. Every entry gets
// the date 1980-01-01, so the same source always gives the same bytes.
function zipFolder(dir, zipPath) {
  const names = readdirSync(dir, { recursive: true })
    .map((name) => name.replaceAll("\\", "/"))
    .filter((name) => statSync(`${dir}/${name}`).isFile())
    .sort();
  const DOS_DATE = 0x21;
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const name of names) {
    const data = readFileSync(`${dir}/${name}`);
    const packed = deflateRawSync(data, { level: 9 });
    const nameBytes = Buffer.from(name, "utf8");
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4); // version needed: 2.0, plain deflate
    head.writeUInt16LE(0x0800, 6); // names are UTF-8
    head.writeUInt16LE(8, 8); // deflate
    head.writeUInt16LE(0, 10);
    head.writeUInt16LE(DOS_DATE, 12);
    head.writeUInt32LE(crc32(data), 14);
    head.writeUInt32LE(packed.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(nameBytes.length, 26);
    locals.push(head, nameBytes, packed);

    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4); // made by
    head.copy(entry, 6, 4, 30); // version needed through name length match the local header
    entry.writeUInt32LE(offset, 42);
    centrals.push(entry, nameBytes);
    offset += head.length + nameBytes.length + packed.length;
  }
  const central = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(names.length, 8);
  end.writeUInt16LE(names.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  writeFileSync(zipPath, Buffer.concat([...locals, central, end]));
  return names.length;
}

rmSync("dist", { recursive: true, force: true });
cpSync("src/extension", "dist/extension", { recursive: true });
const zipPath = `dist/cloakscan-${manifest.version}.zip`;
const count = zipFolder("dist/extension", zipPath);
console.log(`Built CloakScan ${manifest.version} into dist/extension/ and ${zipPath} (${count} files)`);

// Firefox runs the same MV3 files. It wants an add-on ID and, from Firefox 140, a statement of
// what data the add-on collects: none. Chrome warns about the key, so it goes in this copy only.
cpSync("src/extension", "dist/firefox", { recursive: true });
const firefoxManifest = {
  ...manifest,
  browser_specific_settings: {
    gecko: {
      id: "cloakscan@ai-automation-tools.dev",
      strict_min_version: "140.0",
      data_collection_permissions: { required: ["none"] },
    },
  },
};
writeFileSync("dist/firefox/manifest.json", `${JSON.stringify(firefoxManifest, null, 2)}\n`);
const firefoxZip = `dist/cloakscan-firefox-${manifest.version}.zip`;
zipFolder("dist/firefox", firefoxZip);
console.log(`Built the Firefox add-on into dist/firefox/ and ${firefoxZip}`);
