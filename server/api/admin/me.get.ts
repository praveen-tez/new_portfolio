// Who is signed in, the side menu and the unread-message badge. Answers { user: null } when nobody is signed in.
import { eq } from 'drizzle-orm'
import { ADMIN_MENU } from '../../admin/resources'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const user = session?.user as { id: number; username: string } | undefined
  if (!user) return { user: null, unread: 0, menu: [] }
  // the account may have been removed or switched off since the cookie was made
  const row = useDb().select().from(schema.user).where(eq(schema.user.id, user.id)).get()
  if (!row || !row.is_active || !row.is_staff) {
    await clearUserSession(event)
    return { user: null, unread: 0, menu: [] }
  }
  const unread = useDb().select().from(schema.contactMessage).where(eq(schema.contactMessage.is_read, false)).all().length
  return {
    user: { id: row.id, username: row.username },
    unread,
    menu: ADMIN_MENU.map((m) => ({ ...m, badge: m.key === 'messages' && unread ? unread : '' })),
  }
})
