// Applies the reviewed editorial copy in recent-case-studies.mjs to the local portfolio database.
import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { studies } from './recent-case-studies.mjs'

const db = new Database(process.env.DATABASE_PATH || './data/portfolio.db', { fileMustExist: true })
mkdirSync('backups', { recursive: true, mode: 0o700 })
const backup = `backups/before-case-study-copy-${Date.now()}.db`
await db.backup(backup)
console.log(`Backup: ${backup}`)

db.transaction(() => {
  const find = db.prepare('SELECT id FROM casestudy WHERE slug=?')
  const updateCase = db.prepare('UPDATE casestudy SET title=?,tagline=?,card_description=?,platform=? WHERE id=?')
  const deleteBlocks = db.prepare('DELETE FROM contentblock WHERE case_study_id=?')
  const insertBlock = db.prepare(`INSERT INTO contentblock
    (case_study_id,"order",enabled,block_type,stage,heading,nav_label,body,items)
    VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?)`)

  for (const [slug, study] of Object.entries(studies)) {
    const record = find.get(slug)
    if (!record) throw new Error(`Case study not found: ${slug}`)
    updateCase.run(study.title, study.tagline, study.tagline, study.platform, record.id)
    deleteBlocks.run(String(record.id))
    study.sections.forEach(([stage, heading, body, type, items], i) => {
      insertBlock.run(String(record.id), i + 1, type, stage, heading, heading, body, items)
    })
  }
})()

for (const [slug, study] of Object.entries(studies)) {
  const id = db.prepare('SELECT id FROM casestudy WHERE slug=?').get(slug).id
  const count = db.prepare('SELECT count(*) AS n FROM contentblock WHERE case_study_id=? AND enabled=1').get(String(id)).n
  if (count !== study.sections.length) throw new Error(`Unexpected block count for ${slug}`)
  console.log(`${slug}: ${count} sections`)
}
db.close()
