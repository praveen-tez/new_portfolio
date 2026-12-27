// Text helpers (port of the previous template filters: rich, article, linebreaks, slugify, strip_tags).

export const escapeHtml = (s: unknown) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;')

export function slugify(value: string): string {
  return (value || '')
    .normalize('NFKD').replace(/[^\x00-\x7F]/g, '')
    .toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/[-\s]+/g, '-').replace(/^[-_]+|[-_]+$/g, '') // the previous site also trims - and _ from the ends
}

export const stripTags = (html: string) => (html || '').replace(/<[^>]*>/g, '')

/** the standard linebreaks: blank line = new paragraph, single newline = <br>. */
export function linebreaks(text: string): string {
  const value = (text || '').replace(/\r\n|\r/g, '\n')
  return value.split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('\n\n')
}

/** Admin-written text: raw HTML if it already has tags, otherwise paragraphs. */
export function rich(text?: string | null): string {
  const t = text || ''
  if (t.includes('<') && t.includes('>')) return t
  return linebreaks(escapeHtml(t))
}

/** Blog text. Blank line = paragraph. ## heading, ### small heading, > quote, * list, ![words](picture), ``` code fences, **bold**. */
export function article(input?: string | null): string {
  const text = (input || '').replace(/\r/g, '').trim()
  if ((text.includes('<p') || text.includes('<h2')) && !text.includes('```') && !('\n' + text).includes('\n## ')) {
    return text.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, h) => `<h2 id="${slugify(stripTags(h))}">${h}</h2>`)
  }
  const inline = (t: string) => escapeHtml(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  const out: string[] = []
  let para: string[] = []
  let code: string[] = []
  let inCode = false
  const flush = () => {
    if (!para.length) return
    const block = para.join('\n').trim()
    para = []
    const pic = block.match(/^!\[(.*?)\]\((.+?)\)$/)
    if (block.startsWith('### ')) out.push(`<h3>${inline(block.slice(4))}</h3>`)
    else if (block.startsWith('## ')) out.push(`<h2 id="${slugify(block.slice(3))}">${inline(block.slice(3))}</h2>`)
    else if (pic) out.push(`<figure><img src="${escapeHtml(pic[2])}" alt="${escapeHtml(pic[1])}" loading="lazy" /><figcaption>${escapeHtml(pic[1])}</figcaption></figure>`)
    else if (block.startsWith('> ')) out.push(`<blockquote>${inline(block.split('\n').map((l) => (l.startsWith('> ') ? l.slice(2) : l)).join(' '))}</blockquote>`)
    else if (block.startsWith('* ')) out.push(`<ul>${block.split('\n').filter((l) => l.startsWith('* ')).map((l) => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`)
    else out.push(`<p>${inline(block).replace(/\n/g, '<br>')}</p>`)
  }
  for (const line of text.split('\n')) {
    if (line.trim().startsWith('```')) {
      if (inCode) { out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`); code = []; inCode = false }
      else { flush(); inCode = true }
      continue
    }
    if (inCode) code.push(line)
    else if (!line.trim()) flush()
    else para.push(line)
  }
  flush()
  return out.join('\n')
}

/** Lines split on "|" into trimmed cells, e.g. metrics "65% | faster | usability test". */
export function pipeRows(text?: string | null, minCols = 2): string[][] {
  const rows: string[][] = []
  for (const line of (text || '').split(/\r?\n/)) {
    const cells = line.split('|').map((c) => c.trim())
    if (cells.length >= minCols && cells.some(Boolean)) rows.push(cells)
  }
  return rows
}

/** A block's "items" field: one row per non-empty line, cells split on "|". */
export function itemRows(text?: string | null): string[][] {
  return (text || '').split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split('|').map((c) => c.trim()))
}

export const mediaUrl = (path?: string | null) => (path ? `/media/${path}` : '')
