import { runStage2 } from '../agent/stage2.js'

test('stage2 runs and returns an evaluation', async () => {
  const result = await runStage2({
    featureId: 'demo-contact-form',
    githubUsername: process.env.GITHUB_OWNER || 'demo-user'
  })
  expect(result).toHaveProperty('runId')
  expect(result).toHaveProperty('evaluation')
  expect(result.evaluation).toHaveProperty('passed')
}, 60000)
