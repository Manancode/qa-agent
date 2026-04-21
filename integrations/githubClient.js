import axios from 'axios'
import 'dotenv/config'

const headers = {
  Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28'
}

export async function triggerProdDeploy(featureId) {
  await axios.post(
    `https://api.github.com/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/actions/workflows/stage2-prod-verify.yml/dispatches`,
    { ref: 'main', inputs: { feature_id: featureId } },
    { headers }
  )
}
