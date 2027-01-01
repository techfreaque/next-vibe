/** Character data of the XML parts in Office files. */

const XML_ENTITIES = new Map([
  ["amp", "&"],
  ["lt", "<"],
  ["gt", ">"],
  ["apos", "'"],
  ["quot", '"'],
]);

export function decodeXmlText(value: string): string {
  return value.replace(
    /&(#x[\da-fA-F]+|#\d+|amp|lt|gt|apos|quot);/g,
    (entity, name: string) => {
      if (!name.startsWith("#")) {
        return XML_ENTITIES.get(name) ?? entity;
      }
      const point = name.startsWith("#x")
        ? Number.parseInt(name.slice(2), 16)
        : Number.parseInt(name.slice(1), 10);
      return point > 0 && point <= 0x10ffff
        ? String.fromCodePoint(point)
        : entity;
    },
  );
}
