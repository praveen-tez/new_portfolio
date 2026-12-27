import { describe, it, expect } from 'vitest'
import { cleanHtml, readArticle, readPostFile, isPrivateAddress, cleanAddress, allowedPostFile } from '../server/utils/webimport'

describe('post import', () => {
  it('drops scripts, styles, handlers and javascript: links but keeps the text', () => {
    const out = cleanHtml('<div onclick="x()"><h1>Hi</h1><p style="color:red">One <b onmouseover="x()">two</b></p><script>alert(1)</script><a href="javascript:alert(1)">bad</a><a href="/a">ok</a><img src="data:text/html,x"><img src="/p.png" onerror="x()"></div>', 'https://site.test/post')
    expect(out).not.toMatch(/script|onclick|onmouseover|onerror|javascript:|style=|data:/i)
    expect(out).toContain('<h2>Hi</h2>')
    expect(out).toContain('<a href="https://site.test/a"')
    expect(out).toContain('<img src="https://site.test/p.png"')
  })
  it('escapes stray angle brackets', () => { expect(cleanHtml('<p>1 < 2 and <img src=x onerror=1></p>')).not.toMatch(/<img/) })
  it('reads title, cover, date and body of a page', () => {
    const html = '<html><head><title>T | LinkedIn</title><meta property="og:title" content="My post"><meta property="og:image" content="https://x.test/c.jpg"><meta property="article:published_time" content="2025-03-04T10:00:00Z"></head><body><article>' + '<p>word </p>'.repeat(120) + '</article></body></html>'
    const p = readArticle(html, 'https://x.test/a')
    expect(p.title).toBe('My post'); expect(p.image).toBe('https://x.test/c.jpg'); expect(p.date).toBe('2025-03-04'); expect(p.html).toContain('<p>word</p>')
  })
  it('uses the preview and says so for a signed-in-only LinkedIn page', () => {
    const p = readArticle('<html><head><meta property="og:title" content="Post"><meta property="og:description" content="Short preview text"></head><body><div>Sign in to LinkedIn</div></body></html>', 'https://www.linkedin.com/posts/x')
    expect(p.html).toContain('Short preview text'); expect(p.note).toMatch(/LinkedIn/)
  })
  it('refuses addresses inside a network', () => {
    for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.0.5', '172.16.0.1', '169.254.169.254', '::1', 'fd00::1']) expect(isPrivateAddress(ip)).toBe(true)
    expect(isPrivateAddress('93.184.216.34')).toBe(false)
    expect(() => cleanAddress('ftp://x.test')).toThrow()
    expect(cleanAddress('example.com/a#b').toString()).toBe('https://example.com/a')
  })
  it('reads markdown and text files', () => {
    const p = readPostFile('my-note.md', Buffer.from('# Title here\n\nFirst paragraph.\n\n## Part'))
    expect(p.title).toBe('Title here'); expect(p.html).toContain('First paragraph.'); expect(p.html).not.toContain('# Title here')
    expect(allowedPostFile('a.docx')).toBe(false); expect(allowedPostFile('a.HTML')).toBe(true)
  })
})
