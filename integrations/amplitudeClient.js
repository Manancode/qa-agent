import axios from 'axios'
import AdmZip from 'adm-zip'
import 'dotenv/config'

export async function getRecentSessions(featureName) {
  const endTime = Date.now()
  const startTime = endTime - 60 * 60 * 1000

  const formatAmplitudeDate = (ts) =>
    new Date(ts).toISOString().slice(0, 13).replace(/-/g, '').replace('T', 'T')

  const exportResponse = await axios.get('https://amplitude.com/api/2/export', {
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
