// Headless visual QA — screenshots land in .cache/qa (excluded from snapshots).
import chromium from '@sparticuz/chromium'
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { inflate } from '../node_modules/@sparticuz/chromium/build/lambdafs.js'

// outside Lambda the package skips unpacking its shared libs — do it here.
await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br')
await inflate('node_modules/@sparticuz/chromium/bin/fonts.tar.br')
process.env.LD_LIBRARY_PATH = `/tmp/al2023/lib:${process.env.LD_LIBRARY_PATH || ''}`
process.env.FONTCONFIG_PATH = '/tmp/fonts'

const BASE = process.env.BASE || 'http://localhost:5173'
const OUT = '.cache/qa'
mkdirSync(OUT, { recursive: true })

const shots = [
  { name: 'home-desktop', path: '/#/', vp: { width: 1280, height: 900 }, full: false },
  { name: 'home-desktop-full', path: '/#/', vp: { width: 1280, height: 900 }, full: true },
  { name: 'home-mobile', path: '/#/', vp: { width: 390, height: 844 }, full: true },
  { name: 'results-desktop', path: '/#/results?county=Nairobi', vp: { width: 1280, height: 900 }, full: false },
  { name: 'listing-desktop', path: '/#/listing/savannah-flame-grill', vp: { width: 1280, height: 900 }, full: true },
  { name: 'listing-mobile', path: '/#/listing/bahari-beach-grill', vp: { width: 390, height: 844 }, full: true },
  { name: 'imported-detail', path: '/#/listing/jua-breakfast-bar', vp: { width: 1280, height: 900 }, full: false },
  { name: 'imported-new', path: '/#/listing/kilimani-greens-grocers', vp: { width: 1280, height: 900 }, full: false },
]

const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, '--disable-gpu', '--force-device-scale-factor=1'],
  headless: true,
  defaultViewport: null,
})

for (const s of shots) {
  const page = await browser.newPage()
  await page.setViewport(s.vp)
  await page.goto(BASE + s.path, { waitUntil: 'load', timeout: 60000 })
  // let react + images + map settle
  await new Promise((r) => setTimeout(r, 3500))
  await page.screenshot({ path: `${OUT}/${s.name}.png`, fullPage: s.full })
  console.log('shot', s.name)
  await page.close()
}

// ── interaction flows ────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// 1. map preview card
{
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  await page.goto(BASE + '/#/', { waitUntil: 'load' })
  await sleep(2500)
  await page.click('.sk-cluster') // zoom into a cluster
  await sleep(1500)
  const marker = await page.$('.sk-marker')
  if (marker) {
    await marker.click()
    await sleep(700)
  }
  await page.screenshot({ path: `${OUT}/map-preview.png` })
  await page.close()
}

// 2. gallery lightbox
{
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  await page.goto(BASE + '/#/listing/savannah-flame-grill', { waitUntil: 'load' })
  await sleep(2500)
  await page.click('section[aria-label="Photo gallery"] button')
  await sleep(600)
  await page.screenshot({ path: `${OUT}/lightbox.png` })
  await page.close()
}

// 3. results list view + search
{
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  await page.goto(BASE + '/#/results?q=coffee', { waitUntil: 'load' })
  await sleep(2000)
  await page.click('button[aria-label="List view"]')
  await sleep(500)
  await page.screenshot({ path: `${OUT}/results-list.png` })
  await page.close()
}

// 4. claim modal (phase-2 stub)
{
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  await page.goto(BASE + '/#/', { waitUntil: 'load' })
  await sleep(1500)
  const btns = await page.$$('header button')
  for (const b of btns) {
    const t = await b.evaluate((el) => el.textContent)
    if (t.includes('Claim')) {
      await b.click()
      break
    }
  }
  await sleep(600)
  await page.screenshot({ path: `${OUT}/claim-modal.png` })
  await page.close()
}

// 5. claim flow E2E: verify → enrich → submit → dashboard → approve
{
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  await page.goto(BASE + '/#/claim/savannah-flame-grill', { waitUntil: 'load' })
  await sleep(1800)
  await page.screenshot({ path: `${OUT}/claim-verify.png` })
  await page.type('input[placeholder="e.g. Wanjiku Kamau"]', 'Amina Noor')
  await page.type('input[placeholder="07XX XXX XXX"]', '0722000111')
  const clickBtn = async (text) => {
    const handle = await page.evaluateHandle(
      (t) => [...document.querySelectorAll('button')].find((b) => b.textContent.includes(t)),
      text,
    )
    await handle.asElement().click()
  }
  await clickBtn('Send verification code')
  await sleep(500)
  const code = await page.evaluate(() => document.body.innerText.match(/code:\s*(\d{4})/)?.[1])
  console.log('demo otp:', code)
  await page.type('input[placeholder="••••"]', code || '0000')
  await page.screenshot({ path: `${OUT}/claim-otp.png` })
  await clickBtn('Verify & continue')
  await sleep(700)
  await page.screenshot({ path: `${OUT}/claim-enrich.png`, fullPage: true })
  await clickBtn('Submit for review')
  await sleep(700)
  await page.screenshot({ path: `${OUT}/claim-done.png` })
  await page.goto(BASE + '/#/owner', { waitUntil: 'load' })
  await sleep(900)
  await page.screenshot({ path: `${OUT}/owner-pending.png` })
  await clickBtn('Fast-forward review (demo)')
  await sleep(600)
  await page.screenshot({ path: `${OUT}/owner-verified.png` })
  await page.close()
}

await browser.close()
console.log('done')
