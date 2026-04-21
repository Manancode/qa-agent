import { triggerProdDeploy } from '../integrations/githubClient.js'

test('dispatches a workflow without throwing', async () => {
  await expect(triggerProdDeploy('test-feature')).resolves.not.toThrow()
}, 10000)
