export function cloneData<T>(value: T): T {
  return structuredClone(value);
}

export function withDelay<T>(value: T): Promise<T> {
  return Promise.resolve(value);
}
