import express from 'express'
import 'dotenv/config'
import { updateRunStatus, getRunById } from '../db/queries.js'
import { triggerProdDeploy } from '../integrations/githubClient.js'
import { runStage1 } from '../agent/stage1.js'

const app = express()
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.post('/slack/interact', async (req, res) => {
  const payload = JSON.parse(req.body.payload)
  const action = payload.actions[0]
  const runId = parseInt(action.value)

  res.status(200).send('')

  if (action.action_id === 'approve_deploy') {
    await updateRunStatus(runId, 'approved')
    const run = await getRunById(runId)
    if (run) await triggerProdDeploy(run.feature_id)
  }

  if (action.action_id === 'dismiss_alert') {
    await updateRunStatus(runId, 'dismissed')
  }
})

app.post('/run-check', async (req, res) => {
  const notionPageId = req.query.feature
  if (!notionPageId) return res.status(400).json({ error: 'feature param required' })

  res.status(202).json({ message: 'Stage 1 check started', notionPageId })

  await runStage1({
    notionPageId,
    featureId: notionPageId,
    prNumber: null,
    githubUsername: 'manual-trigger'
  }).catch(err => console.error('Stage 1 error:', err))
})

app.get('/health', (req, res) => res.json({ status: 'ok' }))

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
