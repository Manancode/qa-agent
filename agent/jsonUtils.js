export function parseFirstJson(raw) {
  const withoutCodeFences = raw.replace(/```json|```/g, '').trim()
  const withoutThinkTags = withoutCodeFences.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()

  try {
    return JSON.parse(withoutThinkTags)
  } catch {}

  const objectStart = withoutThinkTags.indexOf('{')
  const objectEnd = withoutThinkTags.lastIndexOf('}')
  if (objectStart !== -1 && objectEnd > objectStart) {
    const maybeObject = withoutThinkTags.slice(objectStart, objectEnd + 1)
    try {
      return JSON.parse(maybeObject)
    } catch {}
  }

  const arrayStart = withoutThinkTags.indexOf('[')
  const arrayEnd = withoutThinkTags.lastIndexOf(']')
  if (arrayStart !== -1 && arrayEnd > arrayStart) {
    const maybeArray = withoutThinkTags.slice(arrayStart, arrayEnd + 1)
    return JSON.parse(maybeArray)
  }

  return JSON.parse(withoutThinkTags)
}
