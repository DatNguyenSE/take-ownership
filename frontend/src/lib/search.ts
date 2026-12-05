/** Lowercase and strip Vietnamese accents, so "sac" matches "Sạc". */
export function fold(text: string): string {
  return text
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLocaleLowerCase('vi')
    .trim();
}
