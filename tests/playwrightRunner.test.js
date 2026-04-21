import { runActionPlan } from '../browser/playwrightRunner.js'

const simplePlan = [
  { stepNumber: 1, action: 'Navigate to https://example.com', expectedOutcome: 'Page loads' }
]

test('returns results array with one entry per step', async () => {
  const results = await runActionPlan(simplePlan)
  expect(Array.isArray(results)).toBe(true)
  expect(results.length).toBe(1)
  expect(results[0]).toHaveProperty('step')
  expect(results[0]).toHaveProperty('pageState')
  expect(results[0].pageState.url).toContain('example.com')
}, 30000)
