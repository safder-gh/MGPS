export function enumToList<T extends object>(
  e: T
): { id: number; name: string }[] {
  return Object.keys(e)
    .filter((key) => isNaN(Number(key)))
    .map((key) => ({
      id: (e as any)[key],
      name: key,
    }));
}
