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
  bytes: Uint8Array;
}

/** A record of the ZIP format, its numbers least significant byte first. */
function zipRecord(size: number): {
  bytes: Uint8Array<ArrayBuffer>;
  u16: (at: number, value: number) => void;
  u32: (at: number, value: number) => void;
} {
  const bytes = new Uint8Array(size);
  const view = new DataView(bytes.buffer);
  return {
    bytes,
    u16: (at, value) => view.setUint16(at, value, true),
    u32: (at, value) => view.setUint32(at, value, true),
  };
}

/** ZIP with stored entries, ASCII paths and no source filenames in paths.
 * The caller bounds entry size/count and verifies original digests first. */
export function archiveZip(
  entries: readonly ZipEntry[],
): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const localRecords: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;
  let directorySize = 0;
  for (const { path, bytes } of entries) {
    const name = encoder.encode(path);
    const info = zipRecord(26);
    info.u16(0, 20); // Version required
    info.u16(8, 33); // DOS date, 1980-01-01
    info.u32(10, crc32(bytes));
    info.u32(14, bytes.length);
    info.u32(18, bytes.length);
    info.u16(22, name.length);

    const local = zipRecord(30);
    local.u32(0, 0x04034b50);
    local.bytes.set(info.bytes, 4);
    localRecords.push(local.bytes, name, bytes);

    const central = zipRecord(46);
    central.u32(0, 0x02014b50);
    central.u16(4, 20);
    central.bytes.set(info.bytes, 6);
    central.u32(42, offset);
    directory.push(central.bytes, name);
    directorySize += central.bytes.length + name.length;
    offset += local.bytes.length + name.length + bytes.length;
  }

  const end = zipRecord(22);
  end.u32(0, 0x06054b50);
  end.u16(8, entries.length);
  end.u16(10, entries.length);
  end.u32(12, directorySize);
  end.u32(16, offset);

  const archive = new Uint8Array(offset + directorySize + end.bytes.length);
  let at = 0;
  for (const part of [...localRecords, ...directory, end.bytes]) {
    archive.set(part, at);
    at += part.length;
  }
  return archive;
}
