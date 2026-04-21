import { getPageContent } from '../integrations/notionClient.js'
import { requirementsParser } from './requirementsParser.js'
import { getRecentSessions } from '../integrations/amplitudeClient.js'
import { callClaude } from './claudeClient.js'
import { sendBugAlert, sendPassAlert, getSlackUser } from '../integrations/slackClient.js'
import { insertRun, logClaudeCall, updateRunStatus, getRunByFeatureId } from '../db/queries.js'

const SYSTEM_PROMPT = `You are a QA analyst reviewing user session data from production.

You receive a list of requirements and a list of user session event sequences. Check whether sessions show users completing flows as described in the requirements.

You MUST respond with a valid JSON object and nothing else. No markdown, no explanation, no backticks.

Response shape:
{
  "passed": true | false,
  "severity": "critical" | "major" | "minor" | "none",
  "confidence": "high" | "medium" | "low",
  "findings": [
    {
      "requirement": "which requirement appears to be failing",
      "evidence": "what in the session data suggests this"
    }
  ],
  "summary": "one paragraph plain-English summary"
}`

export async function runStage2({ featureId, githubUsername }) {
  const existingRun = await getRunByFeatureId(featureId)
  const notionPageId = existingRun?.notion_page_id
  if (!notionPageId) throw new Error(`No stage1 run found for featureId: ${featureId}`)

  const runId = await insertRun({ featureId, notionPageId, prNumber: null, githubUsername, stage: 'stage2' })

  const notionContent = await getPageContent(notionPageId)
  const requirements = await requirementsParser(notionContent)
  await logClaudeCall(runId, 1, { notionContent }, requirements)

  const sessions = await getRecentSessions(featureId)

  const userMessage = `Requirements:\n${JSON.stringify(requirements, null, 2)}\n\nSession event sequences from the last hour:\n${JSON.stringify(sessions.slice(0, 20), null, 2)}`
  const raw = await callClaude(SYSTEM_PROMPT, userMessage)
  const clean = raw.replace(/```json|```/g, '').trim()
  const evaluation = JSON.parse(clean)
  await logClaudeCall(runId, 2, { requirements, sessionCount: sessions.length }, evaluation)

  const slackUserId = getSlackUser(githubUsername)

  if (!evaluation.passed) {
    await sendBugAlert({
      featureId,
      notionPageId,
      actionPlan: [],
      evaluation: {
        ...evaluation,
        summary: `${slackUserId ? `<@${slackUserId}> ` : ''}Stage 2 (prod session check): ${evaluation.summary}`
      },
      runId
    })
    await updateRunStatus(runId, 'bug_found')
  } else {
    await sendPassAlert({ featureId })
    await updateRunStatus(runId, 'passed')
  }

  return { runId, evaluation }
}
