const checksumTable = Uint32Array.from(
  Array.from({ length: 256 }).keys(),
  (value) => {
    let remainder = value;
    for (let bit = 0; bit < 8; bit += 1) {
      remainder = (remainder >>> 1) ^ (remainder & 1 ? 0xedb88320 : 0);
    }
    return remainder;
  },
);

function crc32(bytes: Uint8Array): number {
  let remainder = 0xffffffff;
  for (const byte of bytes) {
    remainder = (remainder >>> 8) ^ checksumTable[(remainder ^ byte) & 0xff];
  }
  return (remainder ^ 0xffffffff) >>> 0;
}

interface ZipEntry {
  path: string;
  bytes: Buffer;
}

/** ZIP with stored entries, ASCII paths and no source filenames in paths.
 * The caller bounds entry size/count and verifies original digests first. */
export function archiveZip(entries: readonly ZipEntry[]): Buffer {
  const localRecords: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  let directorySize = 0;
  for (const { path, bytes } of entries) {
    const name = Buffer.from(path, "ascii");
    const info = Buffer.alloc(26);
    info.writeUInt16LE(20, 0); // Version required
    info.writeUInt16LE(33, 8); // DOS date, 1980-01-01
    info.writeUInt32LE(crc32(bytes), 10);
    info.writeUInt32LE(bytes.length, 14);
    info.writeUInt32LE(bytes.length, 18);
    info.writeUInt16LE(name.length, 22);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    info.copy(local, 4);
    localRecords.push(local, name, bytes);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    info.copy(central, 6);
    central.writeUInt32LE(offset, 42);
    directory.push(central, name);
    directorySize += central.length + name.length;
    offset += local.length + name.length + bytes.length;
  }

  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directorySize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...localRecords, ...directory, end]);
}
