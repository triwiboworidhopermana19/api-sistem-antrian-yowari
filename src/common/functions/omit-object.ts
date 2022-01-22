export function omitObject<O extends { [key: string]: any }>(
  obj: O,
  keys: (keyof O)[],
): Partial<O> {
  keys.forEach((key) => {
    delete obj[key];
  });

  return obj;
}
