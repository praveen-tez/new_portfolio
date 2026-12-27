// the standard |truncatewords: keep the first n words and add an ellipsis when something was cut.
export function truncatewords(text: string | null | undefined, n: number): string {
  const words = (text || '').split(/\s+/).filter(Boolean)
  return words.length > n ? words.slice(0, n).join(' ') + ' …' : words.join(' ')
}
export const pad = (n: number, width: number) => String(n).padStart(width, '0')
