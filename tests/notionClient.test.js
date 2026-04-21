import { getPageContent } from '../integrations/notionClient.js'

test('returns non-empty string for a valid page', async () => {
  const content = await getPageContent(process.env.NOTION_PAGE_ID)
  expect(typeof content).toBe('string')
  expect(content.length).toBeGreaterThan(0)
}, 15000)
