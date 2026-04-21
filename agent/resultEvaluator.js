import { callClaude } from './claudeClient.js'

const SYSTEM_PROMPT = `You are a QA evaluator. You receive a test action plan and the results of executing it (page state and any errors at each step). You compare results against the original requirements.

You MUST respond with a valid JSON object and nothing else. No markdown, no explanation, no backticks.

Response shape:
{
  "passed": true | false,
  "severity": "critical" | "major" | "minor" | "none",
  "confidence": "high" | "medium" | "low",
  "findings": [
    {
      "requirement": "which requirement failed",
      "expected": "what should have happened",
      "actual": "what actually happened",
      "stepNumber": 3
    }
  ],
  "summary": "one paragraph plain-English summary of what happened, suitable for a Slack message"
}`

export async function resultEvaluator(actionPlan, executionResults) {
  const userMessage = `Action plan:\n${JSON.stringify(actionPlan, null, 2)}\n\nExecution results:\n${JSON.stringify(
    executionResults.map(r => ({
      step: r.step,
      pageUrl: r.pageState?.url,
      pageTitle: r.pageState?.title,
      bodyTextSnippet: r.pageState?.bodyText?.slice(0, 500),
      error: r.error
    })),
    null,
    2
  )}`

  const raw = await callClaude(SYSTEM_PROMPT, userMessage)
  const clean = raw.replace(/```json|```/g, '').trim()
  return JSON.parse(clean)
}
