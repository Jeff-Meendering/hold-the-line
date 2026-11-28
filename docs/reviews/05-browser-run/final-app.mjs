// Takes the screenshots of the finished app for screenshots/07-final-app,
// from the live site, in headless Chromium over the DevTools protocol.
// Days are played with element.click(), after the half-second guard has
// passed; these are pictures, not tests.
//
// Written and run by the planning chat on Nov 28, 2026, against the build of
// 2e5a808. Shares its first half with docs/reviews/05-browser-run/mt.mjs.
//
//   SRC=<checkout>/src node final-app.mjs <chrome binary> <site url> <output folder>
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const [, , chromePath, url, outDir] = process.argv
mkdirSync(outDir, { recursive: true })
const PORT = 9343
const chrome = spawn(chromePath, [`--remote-debugging-port=${PORT}`, '--no-first-run', `--user-data-dir=${outDir}/profile`, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let target
for (let i = 0; i < 50 && !target; i++) {
  await sleep(100)
  try {
    target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page')
  } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let nextId = 1
const waiting = new Map()
const consoleLines = []
const requests = []
const dialogs = []
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && waiting.has(msg.id)) {
    const { resolve, reject } = waiting.get(msg.id)
    waiting.delete(msg.id)
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result)
  } else if (msg.method === 'Runtime.consoleAPICalled') {
    consoleLines.push(`${msg.params.type}: ${msg.params.args.map((a) => a.value ?? a.description).join(' ')}`)
  } else if (msg.method === 'Runtime.exceptionThrown') {
    consoleLines.push(`exception: ${msg.params.exceptionDetails.text}`)
  } else if (msg.method === 'Log.entryAdded') {
    consoleLines.push(`log ${msg.params.entry.level}: ${msg.params.entry.text}`)
  } else if (msg.method === 'Network.requestWillBeSent') {
    requests.push(msg.params.request.url)
  } else if (msg.method === 'Page.javascriptDialogOpening') {
    dialogs.push(msg.params.message)
    send('Page.handleJavaScriptDialog', { accept: true })
  }
}
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++
    waiting.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
  return r.result.value
}
const viewport = (width, height, mobile = false) =>
  send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile })
const shot = async (name, full = false) => {
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full })
  writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.data, 'base64'))
}
const goto = async () => {
  await send('Page.navigate', { url })
  await sleep(700)
}
const centre = (selector, index = 0) =>
  ev(`(() => { const e = document.querySelectorAll(${JSON.stringify(selector)})[${index}]; if (!e) return null; e.scrollIntoView({block:'nearest'}); const r = e.getBoundingClientRect(); return {x: r.x + r.width/2, y: r.y + r.height/2}; })()`)
const clickAt = async (p, times = 1, gap = 80) => {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y })
  for (let n = 1; n <= times; n++) {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: n })
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: n })
    if (n < times) await sleep(gap)
  }
}
const click = async (selector, index = 0) => clickAt(await centre(selector, index))
const under = (p) =>
  ev(`(() => { const e = document.elementFromPoint(${p.x}, ${p.y}); return e ? (e.closest('button')?.className ?? e.tagName + '.' + e.className) : null; })()`)
const state = () =>
  ev(`(() => ({
    top: document.querySelector('.topbar')?.innerText.replace(/\\s+/g, ' ') ?? null,
    name: document.querySelector('.customer-name')?.textContent ?? null,
    best: document.querySelector('.score-best, .best')?.textContent ?? null,
    h1: document.querySelector('h1')?.textContent ?? null,
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight,
  }))()`)
const COLOUR = `const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  const rgb = (s) => s.match(/[\\d.]+/g).map(Number)
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] > 0.99) return c.slice(0, 3) } return [255, 255, 255] }
  const ratio = (el) => { if (!el) return null; const a = lum(rgb(getComputedStyle(el).color).slice(0, 3)), b = lum(bgOf(el)); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 }`
// Every text colour on the page against its background.
const contrast = () =>
  ev(`(() => { ${COLOUR}
    const seen = new Map(), walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue
      const el = n.parentElement, key = getComputedStyle(el).color + '|' + bgOf(el).join(',')
      if (!seen.has(key)) seen.set(key, { ratio: ratio(el), sample: n.textContent.trim().slice(0, 30) })
    }
    return [...seen.values()] })()`)

// ---------- the game's data, to compare the screens with ----------
const SRC = process.env.SRC
const { customers } = await import(SRC + '/data/customers.ts')
const { QUESTION_SETS, QUESTION_TEXT } = await import(SRC + '/data/questions.ts')
const { RED_FLAG_LABELS, SCAM_TYPE_LABELS } = await import(SRC + '/data/labels.ts')
const byName = new Map(customers.map((c) => [c.name, c]))

const clip = async (name, selector, index = 0) => {
  const r = await ev(`(() => { const e = document.querySelectorAll(${JSON.stringify(selector)})[${index}]; e.scrollIntoView({ block: 'start' }); const b = e.getBoundingClientRect(); return { x: b.x + scrollX - 12, y: b.y + scrollY - 12, width: b.width + 24, height: b.height + 24 } })()`)
  const res = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...r, scale: 1 } })
  writeFileSync(`${outDir}/${name}.png`, Buffer.from(res.data, 'base64'))
}
// Plays a day: asks the first `ask` questions of each customer, decides right, except that the first legit customer is held.
async function day(ask, onCustomer) {
  let slipped = false
  for (let i = 0; i < 6; i++) {
    await sleep(620)
    const name = await ev(`document.querySelector('.customer-name').textContent`)
    const c = byName.get(name)
    if (onCustomer) await onCustomer(i, 'new')
    for (let q = 0; q < ask; q++) {
      await ev(`document.querySelectorAll('button.question')[${q === 2 ? 3 : q}].click()`)
      await sleep(80)
    }
    if (onCustomer) await onCustomer(i, 'asked')
    let decision = c.truth === 'scam' ? 'hold' : 'process'
    if (c.truth === 'legit' && !slipped) { decision = 'hold'; slipped = true }
    await ev(`document.querySelector('.decision.${decision}').click()`)
    await sleep(80)
  }
  await sleep(400)
}
await send('Runtime.enable')
await send('Page.enable')
await viewport(1280, 720)
await goto()
await ev('localStorage.clear()')
await goto()
await shot('01-start-screen')
await ev(`document.querySelector('.start-button').click()`)
await day(3, async (i, when) => {
  if (i === 0 && when === 'new') await shot('02-customer-screen')
  if (i === 0 && when === 'asked') await shot('03-customer-three-answers')
  if (i === 1 && when === 'asked') await shot('04-second-customer-three-answers')
})
await ev('scrollTo(0, 0)')
await shot('05-debrief-top')
await shot('06-debrief-whole-page', true)
const kinds = await ev(`[...document.querySelectorAll('.card')].map((c) => c.querySelectorAll('.sources a').length > 0)`)
if (kinds.includes(true)) await clip('07-debrief-scam-card', '.card', kinds.indexOf(true))
if (kinds.includes(false)) await clip('08-debrief-legit-card', '.card', kinds.indexOf(false))
await goto()
await shot('09-start-screen-with-best-score')
// Phone size.
await viewport(375, 667, true)
await goto()
await shot('10-phone-start-screen', true)
await ev(`document.querySelector('.start-button').click()`)
await day(2, async (i, when) => { if (i === 0 && when === 'asked') await shot('11-phone-customer-screen', true) })
await ev('scrollTo(0, 0)')
await shot('12-phone-debrief-top')
console.log('script', await ev(`[...document.scripts].map((s) => s.src.split('/').pop()).join(', ')`), 'scam card', kinds.indexOf(true), 'legit card', kinds.indexOf(false))
ws.close()
chrome.kill()
process.exit(0)
