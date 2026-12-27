// The number on the Messages badge in the side menu.
import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(() => ({
  count: useDb().select({ n: sql<number>`count(*)` }).from(schema.contactMessage).where(eq(schema.contactMessage.is_read, false)).get()?.n || 0,
}))
