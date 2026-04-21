import { resultEvaluator } from '../agent/resultEvaluator.js'

const plan = [
  { stepNumber: 1, action: 'Navigate to /contact', expectedOutcome: 'Contact form visible' },
  { stepNumber: 2, action: 'Click Submit', expectedOutcome: 'Success message appears' }
]

const results = [
  {
    step: plan[0],
    pageState: { url: 'https://example.com/contact', title: 'Contact', bodyText: 'Name Email Message Submit' },
    error: null
  },
  {
    step: plan[1],
    pageState: { url: 'https://example.com/error', title: 'Error', bodyText: 'Something went wrong' },
    error: null
  }
]

test('returns evaluation with all required fields', async () => {
  const result = await resultEvaluator(plan, results)
  expect(result).toHaveProperty('passed')
  expect(result).toHaveProperty('severity')
  expect(result).toHaveProperty('confidence')
  expect(result).toHaveProperty('findings')
  expect(result).toHaveProperty('summary')
  expect(result.passed).toBe(false)
}, 20000)
