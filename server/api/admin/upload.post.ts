// POST /api/admin/upload  (multipart: file, folder?) -> { path, url }
// Pictures only (png, jpg, webp, gif, svg), at most 10 MB. The kind is read from the file's first bytes, never from its name,
// and the file gets a random name, so nothing the visitor sends can choose where it lands or run as code.
import { mkdirSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { join, resolve } from 'node:path'
import { detectImage } from '../../utils/upload'

const MAX_BYTES = 10 * 1024 * 1024

export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event)
  const file = parts?.find((p) => p.name === 'file' && p.filename !== undefined)
  if (!file) throw adminFail(400, 'Choose a picture to upload.')
  if (file.data.length > MAX_BYTES) throw adminFail(413, 'That file is too big. The limit is 10 MB.')
  const folderRaw = parts?.find((p) => p.name === 'folder')?.data.toString('utf8').trim() ?? ''
  const folder = /^[a-z0-9_-]{1,40}$/.test(folderRaw) ? folderRaw : 'uploads'
  const kind = detectImage(file.data)
  if (!kind.ok) throw adminFail(415, kind.error)
  const name = randomBytes(8).toString('hex') + '.' + kind.ext
  const dir = join(resolve(process.env.MEDIA_ROOT || './media'), folder)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, name), file.data)
  return { path: `${folder}/${name}`, url: `/media/${folder}/${name}` }
})
