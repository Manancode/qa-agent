import { getRecentSessions } from '../integrations/amplitudeClient.js'

test('returns an array (may be empty if no recent events)', async () => {
  const sessions = await getRecentSessions('contact-form')
  expect(Array.isArray(sessions)).toBe(true)
}, 15000)
