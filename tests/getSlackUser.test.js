import { getSlackUser } from '../integrations/slackClient.js'

test('returns slack user id for known github user', () => {
  const id = getSlackUser('your-github-username')
  expect(typeof id).toBe('string')
  expect(id.startsWith('U')).toBe(true)
})

test('returns null for unknown user', () => {
  expect(getSlackUser('unknown-ghost-user')).toBeNull()
})
