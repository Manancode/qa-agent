import { chromium } from 'playwright'
import path from 'path'
import fs from 'fs'

const SCREENSHOT_DIR = '/tmp/qa-screenshots'

function ensureScreenshotDir() {
  if (!fs.existsSync(SCREENSHOT_DIR)) fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
}

async function executeStep(page, step) {
  const action = step.action.toLowerCase()

  if (action.includes('navigate to') || action.includes('go to')) {
    const urlMatch = step.action.match(/https?:\/\/[^\s]+/)
    const pathMatch = step.action.match(/\/[a-z0-9\-\/]+/)
    const target = urlMatch ? urlMatch[0] : (pathMatch ? pathMatch[0] : null)
    if (target) await page.goto(target.startsWith('http') ? target : `${process.env.STAGING_BASE_URL}${target}`)
    return
  }

  if (action.includes('fill') || action.includes('type') || action.includes('enter')) {
    const fieldMatch = step.action.match(/"([^"]+)"\s+(?:field|input)/)
    const valueMatch = step.action.match(/with\s+"([^"]+)"/)
    if (fieldMatch && valueMatch) {
      await page.fill(`[placeholder*="${fieldMatch[1]}" i], [name*="${fieldMatch[1]}" i]`, valueMatch[1])
    }
    return
  }

  if (action.includes('click')) {
    const targetMatch = step.action.match(/"([^"]+)"/)
    if (targetMatch) {
      await page.click(`text="${targetMatch[1]}", button:has-text("${targetMatch[1]}")`)
    }
    return
  }

  if (action.includes('wait')) {
    await page.waitForTimeout(1500)
  }
}

export async function runActionPlan(actionPlan) {
  ensureScreenshotDir()
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const results = []

  for (const step of actionPlan) {
    try {
      await executeStep(page, step)
      await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {})

      const screenshotPath = path.join(SCREENSHOT_DIR, `step-${step.stepNumber}.png`)
      await page.screenshot({ path: screenshotPath, fullPage: true })

      const pageState = {
        url: page.url(),
        title: await page.title(),
        bodyText: await page.evaluate(() => document.body.innerText.slice(0, 2000))
      }

      results.push({ step, screenshotPath, pageState, error: null })
    } catch (err) {
      results.push({ step, screenshotPath: null, pageState: null, error: err.message })
    }
  }

  await browser.close()
  return results
}
