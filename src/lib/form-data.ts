/**
 * Turns a flat `FormData` back into the object shape the content schema
 * validates, by reading each field's name as its path in that shape.
 *
 * This is what lets one identifier do three jobs: it names the input, it
 * locates the value on the way back, and it keys the validation error. There
 * is no per-field mapping table to drift out of step with the markup.
 */

/** React's own action fields, and ours, are transport — not content. */
const RESERVED_PREFIXES = ["$", "__"];

type Container = Record<string, unknown> | unknown[];

/** `links[0].href` → `["links", 0, "href"]`; numeric segments mean arrays. */
export function parseFieldPath(name: string): (string | number)[] {
  return name
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter((segment) => segment.length > 0)
    .map((segment) => (/^\d+$/.test(segment) ? Number(segment) : segment));
}

export function expandFormData(formData: FormData): Record<string, unknown> {
  const root: Record<string, unknown> = {};

  for (const [name, value] of formData.entries()) {
    if (RESERVED_PREFIXES.some((prefix) => name.startsWith(prefix))) continue;
    /** Uploads are handled on their own path, never as document fields. */
    if (typeof value !== "string") continue;

    assignPath(root, parseFieldPath(name), value);
  }

  return root;
}

function read(container: Container, key: string | number): unknown {
  return Array.isArray(container)
    ? container[Number(key)]
    : container[String(key)];
}

function write(container: Container, key: string | number, value: unknown) {
  if (Array.isArray(container)) container[Number(key)] = value;
  else container[String(key)] = value;
}

function assignPath(
  root: Container,
  path: (string | number)[],
  value: string,
): void {
  let container = root;

  for (const [index, segment] of path.entries()) {
    if (index === path.length - 1) {
      write(container, segment, value);
      return;
    }

    let next = read(container, segment);

    if (typeof next !== "object" || next === null) {
      /** The *next* segment decides the shape: a number means an array. */
      next = typeof path[index + 1] === "number" ? [] : {};
      write(container, segment, next);
    }

    container = next as Container;
  }
}
