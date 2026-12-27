// Automated WhatsApp alert to the owner through the free CallMeBot gateway (port of send_automated_whatsapp).
export async function sendAutomatedWhatsapp(phone: string, message: string, apikey?: string): Promise<[boolean, string]> {
  const clean = String(phone || '').replace(/\D/g, '')
  if (!clean) return [false, 'No phone number provided']
  if (!apikey) return [false, 'No CallMeBot API key provided']
  try {
    const url = `https://api.callmebot.com/whatsapp.php?phone=+${clean}&text=${encodeURIComponent(message)}&apikey=${apikey.trim()}`
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PortfolioBot/1.0)' }, signal: AbortSignal.timeout(12000) })
    const body = await res.text()
    if (body.toLowerCase().includes('error')) { console.error('[Automated WhatsApp Error]: CallMeBot error:', body); return [false, body] }
    console.log(`[Automated WhatsApp Success]: Alert dispatched to +${clean}`)
    return [true, body]
  } catch (e: any) {
    console.error('[Automated WhatsApp Exception]:', e?.message || e)
    return [false, String(e?.message || e)]
  }
}
