import { insertRun } from '../db/queries.js'
import 'dotenv/config'

const notionPageId = process.env.NOTION_PAGE_ID

if (!notionPageId) {
  console.error('NOTION_PAGE_ID not set in .env')
  process.exit(1)
}

const runId = await insertRun({
  featureId: 'demo-contact-form',
  notionPageId,
  prNumber: 42,
  githubUsername: process.env.GITHUB_OWNER || 'demo-user',
  stage: 'stage1'
})

console.log(`Seeded demo run with id: ${runId}`)
console.log('Notion page id:', notionPageId)
console.log('To trigger Stage 1 manually: POST /run-check?feature=' + notionPageId)
