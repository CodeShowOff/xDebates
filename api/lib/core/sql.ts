/** Escapes user input that is interpolated into a MySQL LIKE pattern. */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\\\$&");
}
