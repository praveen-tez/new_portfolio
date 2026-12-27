// The resource definitions (fields, labels, help texts) from the server, loaded once.
import type { ResourceDef } from '../../server/admin/resources'

export function useAdminResources() {
  const defs = useState<Record<string, ResourceDef> | null>('admin-defs', () => null)
  async function load(): Promise<Record<string, ResourceDef>> {
    if (!defs.value) defs.value = await $fetch<Record<string, ResourceDef>>('/api/admin/r/_meta')
    return defs.value
  }
  return { defs, load }
}
