import pg from 'pg'
import 'dotenv/config'

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

export async function insertRun({ featureId, notionPageId, prNumber, githubUsername, stage }) {
  const result = await pool.query(
    `INSERT INTO feature_runs (feature_id, notion_page_id, github_pr_number, github_username, stage, status)
     VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING id`,
    [featureId, notionPageId, prNumber, githubUsername, stage]
  )
  return result.rows[0].id
}

export async function updateRunStatus(id, status) {
  await pool.query(`UPDATE feature_runs SET status = $1 WHERE id = $2`, [status, id])
}

export async function logClaudeCall(id, callNumber, input, output) {
  const inputCol = `claude_call${callNumber}_input`
  const outputCol = `claude_call${callNumber}_output`
  await pool.query(
    `UPDATE feature_runs SET ${inputCol} = $1, ${outputCol} = $2 WHERE id = $3`,
    [JSON.stringify(input), JSON.stringify(output), id]
  )
}

export async function getRunByFeatureId(featureId) {
  const result = await pool.query(
    `SELECT * FROM feature_runs WHERE feature_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [featureId]
  )
  return result.rows[0] || null
}

export async function getRunById(id) {
  const result = await pool.query(
    `SELECT * FROM feature_runs WHERE id = $1`,
    [id]
  )
  return result.rows[0] || null
}

export async function getPool() {
  return pool
}
