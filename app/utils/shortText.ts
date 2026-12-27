// Page descriptions stay to one short sentence.
export function firstSentence(text?: string | null, max = 90): string {
  const t = String(text || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
  if (!t) return ''
  const one = /^.*?[.!?](?=\s|$)/.exec(t)?.[0] ?? t
  return one.length > max ? one.slice(0, max).replace(/\s+\S*$/, '') + '…' : one
}
