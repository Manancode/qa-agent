import { getPageContent } from '../integrations/notionClient.js'
import { requirementsParser } from './requirementsParser.js'
import { planGenerator } from './planGenerator.js'
import { runActionPlan } from '../browser/playwrightRunner.js'
import { resultEvaluator } from './resultEvaluator.js'
import { sendBugAlert, sendPassAlert } from '../integrations/slackClient.js'
import { insertRun, logClaudeCall, updateRunStatus } from '../db/queries.js'

export async function runStage1({ notionPageId, featureId, prNumber, githubUsername }) {
  const runId = await insertRun({ featureId, notionPageId, prNumber, githubUsername, stage: 'stage1' })

  const notionContent = await getPageContent(notionPageId)

  const requirements = await requirementsParser(notionContent)
  await logClaudeCall(runId, 1, { notionContent }, requirements)

  const actionPlan = await planGenerator(requirements)
  await logClaudeCall(runId, 2, { requirements }, actionPlan)

  console.log('\n--- Action Plan ---')
  actionPlan.forEach(s => console.log(`${s.stepNumber}. ${s.action}`))
  console.log('-------------------\n')

  const executionResults = await runActionPlan(actionPlan)

  const evaluation = await resultEvaluator(actionPlan, executionResults)
  await logClaudeCall(runId, 3, { actionPlan, executionResults }, evaluation)

  if (!evaluation.passed) {
    await sendBugAlert({ featureId, notionPageId, actionPlan, evaluation, runId })
    await updateRunStatus(runId, 'bug_found')
  } else {
    await sendPassAlert({ featureId })
    await updateRunStatus(runId, 'passed')
  }

  return { runId, evaluation }
}
