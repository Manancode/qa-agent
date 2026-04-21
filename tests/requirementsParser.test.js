import { requirementsParser } from '../agent/requirementsParser.js'

const sampleDoc = `
Feature: Contact Form

Acceptance Criteria:
- The form has fields for Name, Email, and Message
- A success message appears after submission

Relevant URL: https://example.com/contact
`

test('returns an array of structured requirements', async () => {
  const result = await requirementsParser(sampleDoc)
  expect(Array.isArray(result)).toBe(true)
  expect(result.length).toBeGreaterThan(0)
  expect(result[0]).toHaveProperty('requirement')
  expect(result[0]).toHaveProperty('acceptanceCriteria')
  expect(result[0]).toHaveProperty('relevantUrl')
}, 20000)
