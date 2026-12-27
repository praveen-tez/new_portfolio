// The accounts you connected under "Social links": found by their address, so there is one place to manage them.
export function connectedAccounts() {
  const rows = (useDb().select().from(schema.socialLink).all() as any[]).filter((r) => r.enabled && r.url)
  const all = (host: RegExp) => rows.filter((r) => host.test(r.url)).map((r) => r.url as string)
  const mediums = all(/(^|\/\/|\.)medium\.com/i)
  const linkedins = all(/linkedin\.com/i)
  return { medium: mediums[0] || '', linkedin: linkedins[0] || '', mediums, linkedins }
}
