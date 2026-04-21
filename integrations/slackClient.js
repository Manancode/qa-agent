import axios from 'axios'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import 'dotenv/config'

const __dirname = dirname(fileURLToPath(import.meta.url))
const teamConfig = JSON.parse(readFileSync(join(__dirname, '../config/team.config.json'), 'utf8'))

export function getSlackUser(githubUsername) {
  return teamConfig.userMap[githubUsername] || null
}

function formatActionPlan(actionPlan) {
  return actionPlan.map(s => `${s.stepNumber}. ${s.action} → _${s.expectedOutcome}_`).join('\n')
}

export async function sendBugAlert({ featureId, notionPageId, actionPlan, evaluation, runId }) {
  const severityEmoji = { critical: '🔴', major: '🟠', minor: '🟡', none: '🟢' }
  const emoji = severityEmoji[evaluation.severity] || '🐛'

  const blocks = [
    {
      type: 'header',
      text: { type: 'plain_text', text: `${emoji} Bug Detected — ${featureId}` }
    },
    {
      type: 'section',
      fields: [
        { type: 'mrkdwn', text: `*Severity:* ${evaluation.severity}` },
        { type: 'mrkdwn', text: `*Confidence:* ${evaluation.confidence}` }
      ]
    },
    {
      type: 'section',
      text: { type: 'mrkdwn', text: `*What went wrong:*\n${evaluation.summary}` }
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: actionPlan.length > 0
          ? `*Action plan Claude executed:*\n${formatActionPlan(actionPlan)}`
          : `*Stage 2 session check — no browser actions performed*`
      }
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Triggered by:* <https://notion.so/${notionPageId.replace(/-/g, '')}|View Notion requirement>`
      }
    },
    {
      type: 'actions',
      block_id: `run_${runId}`,
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: '✅ Approve & Deploy to Prod' },
          style: 'primary',
          action_id: 'approve_deploy',
          value: String(runId)
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: '❌ Dismiss' },
          style: 'danger',
          action_id: 'dismiss_alert',
          value: String(runId)
        }
      ]
    }
  ]

  await axios.post(process.env.SLACK_WEBHOOK_URL, { blocks })
}

export async function sendPassAlert({ featureId }) {
  await axios.post(process.env.SLACK_WEBHOOK_URL, {
    text: `✅ QA passed for *${featureId}* — no issues found.`
  })
}
