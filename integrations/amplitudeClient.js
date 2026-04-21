import axios from 'axios'
import AdmZip from 'adm-zip'
import 'dotenv/config'

const EXPORT_DELAY_MS = parseInt(process.env.AMPLITUDE_EXPORT_DELAY_HOURS || '4') * 60 * 60 * 1000
const EXPORT_WINDOW_MS = parseInt(process.env.AMPLITUDE_EXPORT_WINDOW_HOURS || '24') * 60 * 60 * 1000

const formatAmplitudeDate = (ts) =>
  new Date(ts).toISOString().slice(0, 13).replace(/-/g, '').replace('T', 'T')

export async function getRecentSessions(featureName) {
  const endTime = Date.now() - EXPORT_DELAY_MS
  const startTime = endTime - EXPORT_WINDOW_MS

  let exportResponse
  try {
    exportResponse = await axios.get('https://amplitude.com/api/2/export', {
      auth: {
        username: process.env.AMPLITUDE_API_KEY,
        password: process.env.AMPLITUDE_SECRET_KEY
      },
      params: {
        start: formatAmplitudeDate(startTime),
        end: formatAmplitudeDate(endTime)
      },
      responseType: 'arraybuffer'
    })
  } catch (err) {
    if (err.response?.status === 404) {
      return []
    }
    throw err
  }

  const zip = new AdmZip(Buffer.from(exportResponse.data))
  const entries = zip.getEntries()
  const lines = entries.flatMap(e =>
    e.getData().toString('utf8').split('\n').filter(Boolean)
  )

  const events = lines.map(line => { try { return JSON.parse(line) } catch { return null } }).filter(Boolean)

  const sessions = {}
  for (const event of events) {
    const sid = event.session_id || event.amplitude_id
    if (!sessions[sid]) sessions[sid] = []
    sessions[sid].push({
      eventType: event.event_type,
      eventProperties: event.event_properties,
      timestamp: event.client_event_time
    })
  }

  return Object.values(sessions)
}
