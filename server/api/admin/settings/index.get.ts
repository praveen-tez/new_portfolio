// The one Site settings row (created if it is somehow missing) with the form description.
import { SETTINGS_FIELDS, SETTINGS_FIELDSETS } from '../../../utils/settingsForm'

export default defineEventHandler(() => {
  const row = settingsRow() as Record<string, any>
  const values: Record<string, any> = {}
  for (const f of SETTINGS_FIELDS) values[f.name] = row[f.name] ?? ''
  return { values, fields: SETTINGS_FIELDS, fieldsets: SETTINGS_FIELDSETS }
})
