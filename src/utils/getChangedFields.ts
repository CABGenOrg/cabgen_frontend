function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (
    typeof a !== "object" ||
    typeof b !== "object" ||
    a === null ||
    b === null
  ) {
    return false;
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every(
    (k) =>
      Object.prototype.hasOwnProperty.call(b, k) &&
      deepEqual(
        (a as Record<string, unknown>)[k],
        (b as Record<string, unknown>)[k],
      ),
  );
}

export function getChangedFields<T extends Record<string, unknown>>(
  initial: T,
  current: T,
): Partial<T> {
  const changed: Record<string, unknown> = {};
  for (const key of Object.keys(current) as (keyof T)[]) {
    // deep compare: zod/react-hook-form re-create nested objects on every
    // parse, so reference equality would flag unchanged objects as changed
    if (current[key] !== undefined && !deepEqual(current[key], initial[key])) {
      changed[key as string] = current[key];
    }
  }
  return changed as Partial<T>;
}
