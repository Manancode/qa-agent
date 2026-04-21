import { Client } from '@notionhq/client'
import 'dotenv/config'

const notion = new Client({ auth: process.env.NOTION_API_KEY })

async function getBlockChildren(blockId) {
  const response = await notion.blocks.children.list({ block_id: blockId })
  return response.results
}

function extractText(block) {
  const type = block.type
  if (!block[type]) return ''
  const richText = block[type].rich_text || []
  return richText.map(t => t.plain_text).join('')
}

export async function getPageContent(pageId) {
  const blocks = await getBlockChildren(pageId)
  const lines = blocks.map(block => {
    const text = extractText(block)
    if (!text) return null
    if (block.type === 'bulleted_list_item') return `- ${text}`
    if (block.type === 'numbered_list_item') return `${text}`
    if (block.type === 'heading_1') return `# ${text}`
    if (block.type === 'heading_2') return `## ${text}`
    if (block.type === 'heading_3') return `### ${text}`
    return text
  })
  return lines.filter(Boolean).join('\n')
}
