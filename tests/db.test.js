import { insertRun, updateRunStatus, getRunByFeatureId, getRunById } from '../db/queries.js'

test('insert and retrieve a run by feature id', async () => {
  const id = await insertRun({
    featureId: 'test-feature-123',
    notionPageId: 'notion-abc',
    prNumber: 1,
    githubUsername: 'testuser',
    stage: 'stage1'
  })
  expect(typeof id).toBe('number')

  await updateRunStatus(id, 'approved')
  const run = await getRunByFeatureId('test-feature-123')
  expect(run.status).toBe('approved')
})

test('getRunById retrieves run by primary key', async () => {
  const id = await insertRun({
    featureId: 'test-feature-by-id',
    notionPageId: 'notion-xyz',
    prNumber: 2,
    githubUsername: 'testuser2',
    stage: 'stage1'
  })

  const run = await getRunById(id)
  expect(run.id).toBe(id)
  expect(run.feature_id).toBe('test-feature-by-id')
})
