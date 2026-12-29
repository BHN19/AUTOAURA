export function cleanName(input: string): string {
  return input.trim().replace(/\s+/g, " ");
}

export function nameKey(input: string): string {
  return cleanName(input).toLowerCase();
}
