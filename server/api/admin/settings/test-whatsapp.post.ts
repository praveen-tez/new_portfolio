// The "send a test alert" button: sends a test WhatsApp message with the SAVED number and key.
import { whatsappTestProblem, digitsOnly, sendCallMeBot, WHATSAPP_TEST_MESSAGE } from '../../../utils/settingsForm'

export default defineEventHandler(async () => {
  const s = settingsRow()
  const problem = whatsappTestProblem(s.whatsapp_number, s.whatsapp_api_key)
  if (problem) return { level: 'warning', message: problem }
  const phone = digitsOnly(s.whatsapp_number)
  const [ok, detail] = await sendCallMeBot(phone, WHATSAPP_TEST_MESSAGE, s.whatsapp_api_key)
  return ok
    ? { level: 'success', message: `Test WhatsApp message sent successfully to +${phone}! Please check your WhatsApp app.` }
    : { level: 'error', message: `CallMeBot delivery failed: ${detail}` }
})
