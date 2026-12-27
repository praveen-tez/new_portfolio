import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import * as schema from '../db/schema'

let instance: ReturnType<typeof create> | null = null

function create() {
  const file = process.env.DATABASE_PATH || './data/portfolio.db'
  mkdirSync(dirname(file), { recursive: true })
  const sqlite = new Database(file)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  return drizzle(sqlite, { schema })
}

/** The one database connection for the whole server. */
export function useDb() {
  return (instance ??= create())
}

export { schema }
