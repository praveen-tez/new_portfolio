// POST /api/admin/blog/import-file (multipart: file, up to 10) -> one draft post per file. .md, .txt and .html only, 2 MB each.
import { allowedPostFile, readPostFile, saveDraft } from '../../../utils/webimport'

export default defineEventHandler(async (event) => {
  const files = ((await readMultipartFormData(event)) || []).filter((p) => p.name === 'file' && p.filename).slice(0, 10)
  if (!files.length) throw adminFail(400, 'Choose a file to upload.')
  const made: { id: number; title: string }[] = []
  const problems: string[] = []
  for (const f of files) {
    const name = String(f.filename)
    if (!allowedPostFile(name)) { problems.push(name + ': use a .md, .txt or .html file'); continue }
    if (f.data.length > 2 * 1024 * 1024) { problems.push(name + ': larger than 2 MB'); continue }
    const post = readPostFile(name, f.data)
    if (!post.html && !post.summary) { problems.push(name + ': the file is empty'); continue }
    const saved = saveDraft(post, { origin: 'file' })
    made.push({ id: saved.id, title: post.title })
  }
  if (!made.length) throw adminFail(422, problems.join('. ') || 'Nothing could be imported.')
  return { made, problems, message: made.length + (made.length === 1 ? ' post' : ' posts') + ' brought in as drafts.' + (problems.length ? ' Skipped: ' + problems.join('; ') + '.' : '') }
})
