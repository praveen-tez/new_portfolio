// Server-only side of the admin resources: which drizzle table belongs to each resource, plus the few special rules
// (hidden columns, extra values, guards). The plain field definitions live in ./resources.ts.
import { schema } from '../utils/db'
import { hashAdminPassword } from '../utils/password.js'
import { adminFail } from '../utils/admin'

type Row = Record<string, any>

export interface Hooks {
  /** Columns never sent to the browser. */
  hide?: string[]
  /** Add display-only values to a row (they are not columns). */
  decorate?: (row: Row) => Row
  /** Change the cleaned values just before a new row is inserted. */
  beforeCreate?: (data: Row) => void
  /** Change the cleaned values just before a row is updated. */
  beforeUpdate?: (data: Row, current: Row, ctx: { userId: number }) => void
  /** Throw to refuse a delete. */
  beforeDelete?: (row: Row, ctx: { userId: number; count: number }) => void
  /** Rows are always saved with this id (singletons). */
  fixedId?: number
}

/** resource key -> drizzle table */
export const tables: Record<string, any> = {
  mobilenavigationlink: schema.mobileNavigationLink,
  navitem: schema.navItem,
  sociallink: schema.socialLink,
  sitesection: schema.siteSection,
  stat: schema.stat,
  tickerline: schema.tickerLine,
  valuecard: schema.valueCard,
  clientlogo: schema.clientLogo,
  testimonial: schema.testimonial,
  boardgroup: schema.boardGroup,
  product: schema.product,
  page: schema.page,
  contentblock: schema.contentBlock,
  sitetext: schema.siteText,
  mediaasset: schema.mediaAsset,
  blogpost: schema.blogPost,
  aboutprofile: schema.aboutProfile,
  aboutsection: schema.aboutSection,
  aboutactivity: schema.aboutActivity,
  timelineentry: schema.timelineEntry,
  user: schema.user,
}

/** Where select boxes that point at another table get their options: key -> table, label column, order column. */
export const optionSources: Record<string, { table: any; label: string; order: string }> = {
  casestudy: { table: schema.caseStudy, label: 'title', order: 'order' },
}

const now = () => new Date().toISOString()

export const hooks: Record<string, Hooks> = {
  blogpost: { decorate: (r) => ({ ...r, on_medium: !!r.medium_url, on_linkedin: !!r.linkedin_url }) },
  mediaasset: { decorate: (r) => ({ ...r, copy_url: r.file ? '/media/' + r.file : '' }) },
  aboutprofile: { fixedId: 1 },
  user: {
    hide: ['password'],
    beforeCreate(data) {
      if (!data.password) throw adminFail(422, 'Please correct the error below.', { password: ['This field is required.'] })
      data.password = hashAdminPassword(String(data.password))
      data.date_joined = now()
    },
    beforeUpdate(data, current, ctx) {
      if (data.password) data.password = hashAdminPassword(String(data.password))
      else delete data.password
      if (current.id === ctx.userId && (data.is_active === false || data.is_staff === false)) {
        throw adminFail(422, 'You cannot switch off your own account.', { is_active: ['You cannot switch off your own account.'] })
      }
    },
    beforeDelete(row, ctx) {
      if (row.id === ctx.userId) throw adminFail(400, 'You cannot delete the account you are signed in with.')
      if (ctx.count <= 1) throw adminFail(400, 'You cannot delete the last user.')
    },
  },
}
