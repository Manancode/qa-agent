import 'dotenv/config'

const PROVIDER = process.env.AI_PROVIDER || 'anthropic'

async function callAnthropic(systemPrompt, userMessage) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const response = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
    max_tokens: 1000,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }]
  })
  return response.content.filter(b => b.type === 'text').map(b => b.text).join('\n')
}

async function callGemini(systemPrompt, userMessage) {
  const { GoogleGenerativeAI } = await import('@google/generative-ai')
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    systemInstruction: systemPrompt
  })
  const result = await model.generateContent(userMessage)
  return result.response.text()
}

async function callOpenAI(systemPrompt, userMessage) {
  const { default: OpenAI } = await import('openai')
  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
  })
  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    max_tokens: 1000,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage }
    ]
  })
  return response.choices[0].message.content
}

export async function callClaude(systemPrompt, userMessage) {
  if (PROVIDER === 'gemini') return callGemini(systemPrompt, userMessage)
  if (PROVIDER === 'openai') return callOpenAI(systemPrompt, userMessage)
  return callAnthropic(systemPrompt, userMessage)
}
