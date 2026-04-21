import { runStage1 } from '../agent/stage1.js'

test('stage1 runs end-to-end and returns an evaluation', async () => {
  const result = await runStage1({
    notionPageId: process.env.NOTION_PAGE_ID,
    featureId: 'demo-contact-form',
    prNumber: 1,
    githubUsername: process.env.GITHUB_OWNER || 'demo-user'
  })
  expect(result).toHaveProperty('runId')
  expect(result).toHaveProperty('evaluation')
  expect(result.evaluation).toHaveProperty('passed')
}, 120000)
