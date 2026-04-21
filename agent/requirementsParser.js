import { callClaude } from './claudeClient.js'

const SYSTEM_PROMPT = `You are a QA analyst. You read feature requirement documents written in natural language and extract structured requirements.

You MUST respond with a valid JSON array and nothing else. No markdown, no explanation, no backticks.

Each element has this shape:
{
  "requirement": "short label for this requirement",
  "acceptanceCriteria": "exact condition that must be true for this to pass",
  "relevantUrl": "the URL to test, or null if not specified"
}`

export async function requirementsParser(notionPageContent) {
  const userMessage = `Extract all testable requirements from this document:\n\n${notionPageContent}`
  const raw = await callClaude(SYSTEM_PROMPT, userMessage)
  const clean = raw.replace(/```json|```/g, '').trim()
  return JSON.parse(clean)
}
