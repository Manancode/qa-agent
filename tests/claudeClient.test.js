import { callClaude } from '../agent/claudeClient.js'

test('returns a non-empty string', async () => {
  const result = await callClaude('You are a helpful assistant.', 'Say the word OK and nothing else.')
  expect(typeof result).toBe('string')
  expect(result.trim().length).toBeGreaterThan(0)
}, 15000)
