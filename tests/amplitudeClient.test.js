import { getRecentSessions } from '../integrations/amplitudeClient.js'

test('returns an array - empty if no data available yet (404 is handled)', async () => {
  const sessions = await getRecentSessions('contact-form')
  expect(Array.isArray(sessions)).toBe(true)
}, 15000)
