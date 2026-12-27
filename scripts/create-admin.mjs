// Create (or reset the password of) an admin user.  Usage: npm run db:user -- <username> <password>
import Database from 'better-sqlite3'
import { hashAdminPassword } from '../server/utils/password.js'

const [username, password] = process.argv.slice(2)
if (!username || !password || password.length < 8) {
  console.error('Usage: npm run db:user -- <username> <password (8+ characters)>')
  process.exit(1)
}
const db = new Database(process.env.DATABASE_PATH || './data/portfolio.db')
const hash = hashAdminPassword(password)
const found = db.prepare('SELECT id FROM admin_user WHERE username = ?').get(username)
if (found) db.prepare('UPDATE admin_user SET password = ? WHERE id = ?').run(hash, found.id)
else db.prepare("INSERT INTO admin_user (username, password, is_staff, is_superuser, is_active, date_joined) VALUES (?, ?, 1, 1, 1, datetime('now'))").run(username, hash)
console.log(found ? 'Password updated for' : 'Admin created:', username)
