import { callClaude } from './claudeClient.js'

const SYSTEM_PROMPT = `You are a QA engineer. You receive a list of structured requirements and produce a step-by-step browser action plan to test them.

You MUST respond with a valid JSON array and nothing else. No markdown, no explanation, no backticks.

Each step has this shape:
{
  "stepNumber": 1,
  "action": "human-readable description of what to do (e.g. Navigate to /contact, Click the Submit button)",
  "expectedOutcome": "what should be visible or true after this action"
}

Maximum 10 steps. Start with navigation. End with the final verification.`

export async function planGenerator(structuredRequirements) {
  const userMessage = `Generate a browser action plan to test these requirements:\n\n${JSON.stringify(structuredRequirements, null, 2)}`
  const raw = await callClaude(SYSTEM_PROMPT, userMessage)
  const clean = raw.replace(/```json|```/g, '').trim()
  const plan = JSON.parse(clean)
  if (plan.length > 10) plan.splice(10)
  return plan
}
