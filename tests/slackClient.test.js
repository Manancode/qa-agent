import { sendPassAlert } from '../integrations/slackClient.js'

test('sends a pass alert without throwing', async () => {
  await expect(sendPassAlert({ featureId: 'test-feature' })).resolves.not.toThrow()
}, 10000)
