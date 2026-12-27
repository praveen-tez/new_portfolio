// What the project form looks like: groups, fields, help texts (so the screen and the rules never disagree).
import { PROJECT_FIELDS, PROJECT_FIELDSETS, BLOCK_FIELDS, BLOCK_FIELDSETS, BULK_ACTIONS } from '../../../utils/projectForm'

export default defineEventHandler(() => ({
  fields: PROJECT_FIELDS,
  fieldsets: PROJECT_FIELDSETS,
  block_fields: BLOCK_FIELDS,
  block_fieldsets: BLOCK_FIELDSETS,
  bulk_actions: Object.entries(BULK_ACTIONS).map(([key, a]) => ({ key, label: a.label })),
}))
