import { planGenerator } from '../agent/planGenerator.js'

const sampleRequirements = [
  {
    requirement: 'Contact form submission',
    acceptanceCriteria: 'Success message appears after submission',
    relevantUrl: 'https://example.com/contact'
  }
]

test('returns an array of steps with max 10 items', async () => {
  const result = await planGenerator(sampleRequirements)
  expect(Array.isArray(result)).toBe(true)
  expect(result.length).toBeGreaterThan(0)
  expect(result.length).toBeLessThanOrEqual(10)
  expect(result[0]).toHaveProperty('stepNumber')
  expect(result[0]).toHaveProperty('action')
  expect(result[0]).toHaveProperty('expectedOutcome')
}, 20000)
