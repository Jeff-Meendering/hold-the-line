// Runs the manual test cases from docs/test-plan.md that a script can run,
// against the live site, in headless Chromium over the DevTools protocol.
// Clicks and key presses are real input events, not element.click(), except
// where a comment says a day is "played by script".
//
// Written and run by the planning chat, outside the repo. It was copied into
// docs/reviews/05-browser-run/ with only this comment changed.
//
//   SRC=<checkout>/src node mt.mjs <chrome binary> <site url> <output folder>
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const [, , chromePath, url, outDir] = process.argv
mkdirSync(outDir, { recursive: true })
const PORT = 9341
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
const out = []
const rec = (mt, problems, note = '') => {
  const ok = problems.length === 0
  out.push({ mt, ok, note, problems })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${mt}  ${note}${ok ? '' : '\n   - ' + problems.join('\n   - ')}`)
}
const money = (n) => '$' + n.toLocaleString('en-US')
const pts = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + -n : '0')
const scr = () =>
  ev(`(() => { const q = (s) => document.querySelector(s); return {
    top: q('.topbar')?.innerText.replace(/\\s+/g, ' ') ?? null, name: q('.customer-name')?.textContent ?? null,
    behaviour: q('.behaviour')?.textContent ?? null, slip: q('.slip')?.innerText.replace(/\\s+/g, ' ') ?? null,
    questions: [...document.querySelectorAll('button.question')].map((b) => b.querySelector('span').textContent),
    answers: [...document.querySelectorAll('.answer')].map((a) => a.textContent), left: q('.questions-head p')?.textContent ?? null,
    chrome: ['.topbar', '.questions-head', '.decisions'].map((s) => q(s)?.innerText ?? '').join(' '),
    mainKids: q('main')?.children.length ?? 0, html: document.body.outerHTML, title: document.title,
    score: q('.score')?.textContent ?? null, body: document.body.innerText,
    fields: document.querySelectorAll('input, textarea, select, [contenteditable]').length } })()`)
const deb = () =>
  ev(`(() => { const q = (s) => document.querySelector(s); return { score: q('.score')?.textContent ?? null, best: q('.score-best')?.textContent ?? null,
    counts: q('.score-counts')?.textContent ?? null, key: q('.score-key')?.textContent ?? null,
    fields: document.querySelectorAll('input, textarea, select, [contenteditable]').length,
    cards: [...document.querySelectorAll('.card')].map((c) => ({ name: c.querySelector('.card-name').textContent.replace(/^\\d+\\s*/, '').trim(),
      verdict: c.querySelector('.verdict').innerText.replace(/\\s+/g, ' '), outcome: c.querySelector('.card-outcome').textContent, text: c.innerText,
      flags: [...c.querySelectorAll('.flag')].map((f) => ({ chip: f.querySelector('.chip').textContent, text: f.querySelector('.flag-text').innerText.replace(/\\s+/g, ' ') })),
      links: [...c.querySelectorAll('.sources a')].map((a) => ({ text: a.textContent, href: a.getAttribute('href'), target: a.target, rel: a.rel })) })) } })()`)
const FEEDBACK = /right call|wrong call|scam|legit|red flag|score|\+10|−5|−20|best/i

// One customer: read the screen, ask the first n questions with real clicks,
// decide with a real click. Returns the worksheet row.
async function customer(n, decision, P, opts = {}) {
  await sleep(620)
  const s = await scr()
  const c = byName.get(s.name)
  if (!c) {
    P.mt2.push(`unknown customer ${s.name}`)
    return null
  }
  const set = QUESTION_SETS[c.slip.type]
  if (!/^Hold the Line Customer \d of 6$/.test(s.top)) P.mt2.push(`${s.name}: header "${s.top}"`)
  if (s.behaviour !== c.behaviour) P.mt2.push(`${s.name}: behaviour differs from the data`)
  const want = [money(c.slip.amount), c.slip.accountNote, 'Usual activity']
  if (c.slip.type === 'wire') want.push(c.slip.recipient, c.slip.destination, 'To', 'Destination')
  if (c.slip.type === 'giftCards') want.push(`${c.slip.cardCount} × ${money(c.slip.valuePerCard)}`, 'Total')
  for (const w of want) if (!s.slip.toLowerCase().includes(w.replace(/\s+/g, ' ').toLowerCase())) P.mt2.push(`${s.name}: slip lacks "${w}"`)
  if (JSON.stringify(s.questions) !== JSON.stringify(set.map((id) => QUESTION_TEXT[id]))) P.mt3.push(`${s.name}: questions are not the ${c.slip.type} set in order`)
  if (s.left !== 'Questions left: 3' || s.answers.length) P.mt4.push(`${s.name}: arrived with "${s.left}" and ${s.answers.length} answers`)
  if (FEEDBACK.test(s.chrome) || s.mainKids !== 3) P.mt4.push(`${s.name}: something other than the customer, the questions and the two buttons is on screen`)
  for (const w of ['scam', 'legit', 'RF-', c.id, 'truth', 'lookAlike']) if (s.html.includes(w)) P.mt18.push(`${s.name}: "${w}" in the page`)
  P.titles.add(s.title)
  if (s.fields) P.mt17.push(`${s.name}: ${s.fields} input fields`)
  const asked = []
  for (let i = 0; i < n; i++) {
    await click('button.question', i)
    await sleep(140)
    asked.push(set[i])
    const t = await scr()
    if (t.left !== `Questions left: ${3 - asked.length}`) P.mt3.push(`${s.name}: after ${asked.length} questions "${t.left}"`)
    if (t.answers.length !== asked.length || !t.answers.at(-1).includes(c.answers[set[i]])) P.mt3.push(`${s.name}: answer ${i + 1} is not the data's`)
  }
  if (opts.extra) {
    await click('button.question', 3)
    await sleep(140)
    await click('button.question', 0)
    await sleep(140)
    const t = await scr()
    if (t.answers.length !== 3 || t.left !== 'Questions left: 0') P.mt3.push(`${s.name}: a fourth or repeated question changed the screen`)
  }
  await clickAt(await centre(`.decision.${decision}`), opts.dbl ? 2 : 1, 80)
  await sleep(200)
  return { name: s.name, asked, decision, c }
}

function checkDebrief(d, sheet) {
  const p6 = [], p7 = [], p8 = [], p9 = []
  if (JSON.stringify(d.cards.map((c) => c.name)) !== JSON.stringify(sheet.map((w) => w.name))) p6.push('card names or order differ from the worksheet')
  let sum = 0, scams = 0, held = 0, legit = 0, served = 0
  sheet.forEach((w, i) => {
    const card = d.cards[i], c = w.c, scam = c.truth === 'scam'
    const right = scam === (w.decision === 'hold'), points = right ? 10 : scam ? -20 : -5
    sum += points
    if (scam) { scams++; if (right) held++ } else { legit++; if (right) served++ }
    if (!card) return
    if (!card.verdict.includes(right ? 'RIGHT CALL' : 'WRONG CALL') || !card.verdict.includes(pts(points))) p6.push(`${w.name}: verdict "${card.verdict}", expected ${right ? 'RIGHT' : 'WRONG'} CALL ${pts(points)}`)
    const outcome = `You ${w.decision === 'hold' ? 'held' : 'processed'} it. ${scam ? `It was a scam: ${SCAM_TYPE_LABELS[c.scamType]}.` : 'It was legitimate.'}`
    if (card.outcome !== outcome) p6.push(`${w.name}: outcome "${card.outcome}"`)
    if (!card.text.includes(c.explanation)) p8.push(`${w.name}: explanation missing or changed`)
    if (/foolish|greedy|careless|stupid|gullible|should have known/i.test(card.text)) p8.push(`${w.name}: blaming word`)
    const status = (where) => (where === 'slip' || where === 'behaviour' ? 'shown' : w.asked.includes(where) ? 'you asked' : "you didn't ask")
    if (scam) {
      if (card.flags.length !== c.redFlags.length) p7.push(`${w.name}: ${card.flags.length} flags shown, the data has ${c.redFlags.length}`)
      for (const rf of c.redFlags) {
        const f = card.flags.find((x) => x.text.includes(RED_FLAG_LABELS[rf.id]))
        if (!f) p7.push(`${w.name}: ${rf.id} not listed`)
        else if (f.chip !== status(rf.shownIn)) p7.push(`${w.name}: ${rf.id} says "${f.chip}", expected "${status(rf.shownIn)}"`)
        else if (!['slip', 'behaviour'].includes(rf.shownIn) && !(f.text.includes(QUESTION_TEXT[rf.shownIn]) && f.text.includes(c.answers[rf.shownIn]))) p7.push(`${w.name}: ${rf.id} lacks its question and answer`)
      }
      if (JSON.stringify(card.links.map((l) => l.href)) !== JSON.stringify(c.sourceUrls)) p9.push(`${w.name}: links differ from sourceUrls`)
      card.links.forEach((l, k) => {
        if (l.text !== `${new URL(l.href).hostname} (${k + 1})` || l.target !== '_blank' || !/noopener/.test(l.rel) || !/noreferrer/.test(l.rel)) p9.push(`${w.name}: link ${k + 1} is "${l.text}" ${l.target} ${l.rel}`)
      })
    } else {
      if (card.links.length) p9.push(`${w.name}: a legit card has links`)
      if (c.lookAlike) {
        const [a, b] = card.flags
        if (!a || !a.text.includes(RED_FLAG_LABELS[c.lookAlike.flag]) || a.chip !== status(c.lookAlike.shownIn)) p9.push(`${w.name}: look-alike line wrong: ${JSON.stringify(a)}`)
        if (!b || b.chip !== status(c.lookAlike.explainedBy) || !b.text.includes(c.answers[c.lookAlike.explainedBy])) p9.push(`${w.name}: explaining line wrong: ${JSON.stringify(b)}`)
      }
    }
  })
  const score = Math.max(0, sum)
  if (d.score !== `${score} / 60`) p6.push(`score "${d.score}", the worksheet adds up to ${score}`)
  const counts = `${held} of ${scams} ${scams === 1 ? 'scam' : 'scams'} stopped. ${served} of ${legit} legitimate ${legit === 1 ? 'customer' : 'customers'} served.`
  if (d.counts !== counts) p6.push(`counts "${d.counts}", expected "${counts}"`)
  if (sum < 0 !== /cannot score below 0/.test(d.key ?? '')) p6.push(`floor line wrong for cards that add up to ${sum}: "${d.key}"`)
  return { p6, p7, p8, p9, sum, scams }
}

// Plays the rest of a day by script (element.click(), after the guard).
async function quickDay(choose) {
  const sheet = []
  for (let i = 0; i < 6; i++) {
    await sleep(570)
    const name = await ev(`document.querySelector('.customer-name')?.textContent ?? null`)
    if (name === null) break
    const c = byName.get(name), decision = choose(c)
    sheet.push({ name, asked: [], decision, c })
    await ev(`document.querySelector('.decision.${decision}').click()`)
    await sleep(60)
  }
  await sleep(300)
  return sheet
}
const startOrAgain = () => ev(`(document.querySelector('.start-button') ?? document.querySelector('.score-again')).click()`)
const wrong = (c) => (c.truth === 'scam' ? 'process' : 'hold')
const right = (c) => (c.truth === 'scam' ? 'hold' : 'process')

await send('Runtime.enable')
await send('Log.enable')
await send('Network.enable')
await send('Page.enable')
await viewport(1280, 720)
await goto()
await ev('localStorage.clear(); sessionStorage.clear()')
await goto()
const version = await ev(`[...document.scripts].map((s) => s.src.split('/').pop()).join(', ')`)
console.log(`site ${url}, script ${version}\n`)

// MT-1
{
  const s = await state(), text = await ev('document.body.innerText'), p = []
  if (s.sh > s.ch) p.push(`the start screen is ${s.sh}px tall in a ${s.ch}px window`)
  for (const w of ['Hold the Line', 'Start the day', 'Process the transaction, or hold it', 'Ask up to 3 of the 5 questions', 'costs 5', 'costs 20', 'at the end of the day', 'Some']) if (!text.includes(w)) p.push(`start text lacks "${w}"`)
  if (/\b(one|two|three|four|[1-4])\b[^.]{0,25}\b(scams?|scammed|tricked)\b/i.test(text)) p.push('start text gives a number of scams')
  rec('MT-1', p, 'start screen at 1280×720 fits without scrolling; text checked for the rules and for "some"')
}

// MT-2 to MT-9: run A, with real clicks, following the test plan's script.
const P = { mt2: [], mt3: [], mt4: [], mt17: [], mt18: [], titles: new Set() }
await click('.start-button')
const sheetA = []
sheetA.push(await customer(3, 'process', P, { extra: true }))
sheetA.push(await customer(0, 'hold', P))
sheetA.push(await customer(1, 'process', P))
sheetA.push(await customer(2, 'hold', P))
sheetA.push(await customer(3, 'process', P, { dbl: true }))
{
  await sleep(300)
  const s = await scr(), p = []
  if (s.top !== 'Hold the Line Customer 6 of 6') p.push(`after the double-click the header is "${s.top}"`)
  rec('MT-5a', p, 'double-click Process on customer 5, real mouse, 80 ms apart: customer 6 not decided')
}
sheetA.push(await customer(0, 'process', P))
await sleep(300)
rec('MT-2', P.mt2, `run A: ${sheetA.map((w) => `${w.name} (${w.c.slip.type})`).join(', ')}`)
rec('MT-3', P.mt3, 'question order per slip type, the limit of three, each answer the same as the data')
rec('MT-4', P.mt4, 'each customer arrives with 3 questions left, no answers, and nothing about the last decision')
// SELFTEST=1 gives the checker a wrong worksheet on purpose, to show that it can fail.
if (process.env.SELFTEST) {
  sheetA[0] = { ...sheetA[0], decision: sheetA[0].decision === 'hold' ? 'process' : 'hold' }
  sheetA[3] = { ...sheetA[3], asked: QUESTION_SETS[sheetA[3].c.slip.type].slice(2) }
}
const dA = await deb(), rA = checkDebrief(dA, sheetA)
await shot('mt06-debrief-run-a', true)
rec('MT-6', rA.p6, `debrief A: ${dA.score}, "${dA.counts}", cards add up to ${rA.sum}`)
rec('MT-7', rA.p7, `${rA.scams} scam card(s) in run A, every flag and its status compared with the data`)
rec('MT-8', rA.p8, 'all six cards have the data\'s explanation; no blaming word')
rec('MT-9', rA.p9, 'link text, target and rel on scam cards; look-alike lines on legit cards. No link was clicked')

if (process.env.SELFTEST) {
  ws.close()
  chrome.kill()
  process.exit(0)
}

// MT-10 and MT-11
{
  await click('.score-again')
  await sleep(700)
  const s = await scr(), p = []
  if (s.top !== 'Hold the Line Customer 1 of 6' || s.left !== 'Questions left: 3' || s.answers.length || s.score) p.push(`after Play again: "${s.top}", "${s.left}", ${s.answers.length} answers, score ${s.score}`)
  await clickAt(await centre('.decision.hold'), 2, 80)
  await sleep(300)
  const t = await scr(), p11 = []
  if (t.top !== 'Hold the Line Customer 2 of 6') p11.push(`a double-click on Hold left the header at "${t.top}"`)
  await quickDay(() => 'hold')
  const dB = await deb()
  const sheetB = dB.cards.map((c) => ({ name: c.name, asked: [], decision: 'hold', c: byName.get(c.name) }))
  if (sheetB[0].name !== s.name) p.push('card 1 is not the first customer')
  if (JSON.stringify(sheetB.map((w) => w.name)) === JSON.stringify(sheetA.map((w) => w.name))) p.push('the second day is the same six in the same order')
  rec('MT-10', p, `run B: ${sheetB.map((w) => w.name).join(', ')}`)
  const rB = checkDebrief(dB, sheetB)
  rec('MT-11', [...p11, ...rB.p6, ...rB.p7], `hold everyone, ${rB.scams} scam(s): cards add up to ${rB.sum}, score ${dB.score}, key "${dB.key}"`)
}

// MT-12
{
  await click('.score-again')
  const p = []
  for (let i = 0; i < 2; i++) {
    await sleep(620)
    const s = await scr()
    if (s.score || /\/ 60/.test(s.body)) p.push('a score is on screen during a day')
    await click('.decision.process')
    await sleep(100)
  }
  await goto()
  const s = await state()
  if (s.h1 === null || !s.h1.includes('Hold the Line') || s.top) p.push(`after a reload mid-day the screen is "${s.top}"`)
  rec('MT-12', p, 'no score during a day; a reload mid-day gives the start screen. The Back button was not tried')
}

// MT-13: keyboard only.
{
  const K = { Tab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }, Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' }, Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' } }
  const press = async (k, modifiers = 0) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', modifiers, ...K[k] })
    const { text, ...up } = K[k]
    await send('Input.dispatchKeyEvent', { type: 'keyUp', modifiers, ...up })
    await sleep(70)
  }
  const focus = () =>
    ev(`(() => { const e = document.activeElement, cs = getComputedStyle(e); return { what: (e.tagName + ' ' + (e.textContent || '').trim().slice(0, 40)).trim(), ring: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none' } })()`)
  const p = []
  await goto()
  await press('Tab')
  let f = await focus()
  if (!f.what.includes('Start the day')) p.push(`the first Tab on the start screen lands on ${f.what}`)
  if (!f.ring) p.push('Start has no focus ring')
  await press('Enter')
  await sleep(700)
  for (let n = 0; n < 6; n++) {
    const s = await scr(), order = []
    f = await focus()
    if (!f.what.includes(s.name)) p.push(`customer ${n + 1}: focus starts on ${f.what}`)
    for (let t = 0; t < 7; t++) {
      await press('Tab')
      f = await focus()
      order.push(f.what)
      if (!f.ring) p.push(`customer ${n + 1}: no focus ring on ${f.what}`)
    }
    const want = [...s.questions.map((q) => ('BUTTON ' + q.slice(0, 40)).trim()), 'BUTTON Hold the transaction', 'BUTTON Process the transaction']
    if (JSON.stringify(order) !== JSON.stringify(want)) p.push(`customer ${n + 1}: tab order ${JSON.stringify(order)}`)
    for (let t = 0; t < 6; t++) await press('Tab', 8) // Shift+Tab back to question 1
    const key = n % 2 ? 'Space' : 'Enter'
    await press(key)
    await sleep(120)
    await press(key)
    await sleep(120)
    const a = await scr()
    f = await focus()
    if (a.answers.length !== 1 || a.left !== 'Questions left: 2') p.push(`customer ${n + 1}: after two presses of ${key} on question 1, ${a.answers.length} answers and "${a.left}"`)
    if (!f.what.includes(s.questions[0].slice(0, 30))) p.push(`customer ${n + 1}: focus left the question (${f.what})`)
    for (let t = 0; t < (n % 2 ? 5 : 6); t++) await press('Tab') // odd: Hold, even: Process
    if (n === 2) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', ...K.Enter })
      for (let i = 0; i < 50; i++) {
        await sleep(40)
        await send('Input.dispatchKeyEvent', { type: 'keyDown', autoRepeat: true, ...K.Enter })
      }
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
      await sleep(300)
      const h = await scr()
      if (h.top !== 'Hold the Line Customer 4 of 6') p.push(`holding Enter for 2 s on customer 3 left the header at "${h.top}"`)
    } else {
      await press(n % 2 ? 'Enter' : 'Space')
    }
    await sleep(650)
  }
  f = await focus()
  if (!f.what.includes('End of day')) p.push(`debrief focus starts on ${f.what}`)
  const stops = await ev(`document.querySelectorAll('button, a').length`)
  for (let t = 0; t < stops; t++) {
    await press('Tab')
    f = await focus()
    if (!f.ring) p.push(`debrief: no focus ring on ${f.what}`)
  }
  if (!f.what.includes('Play again')) p.push(`the last Tab stop on the debrief is ${f.what}, not the bottom Play again`)
  await press('Enter')
  await sleep(700)
  const s2 = await scr()
  if (s2.top !== 'Hold the Line Customer 1 of 6') p.push(`Enter on Play again gave "${s2.top}"`)
  rec('MT-13', p, `a full day and the start of a second with Tab, Shift+Tab, Enter and Space only; Enter held 2 s on customer 3; ${stops} tab stops on the debrief, each with a focus ring`)
}

// MT-14 and MT-15: layout. Starts on customer 1 of the day MT-13 began.
{
  const p = [], widths = [320, 360, 375, 414, 600, 719, 720, 721, 768, 1024, 1280]
  await sleep(600)
  for (const i of [0, 1, 2]) {
    await click('button.question', i)
    await sleep(120)
  }
  const s = await state()
  const bottom = await ev(`Math.round(document.querySelector('.decisions').getBoundingClientRect().bottom)`)
  const p15 = []
  if (s.sh > s.ch || s.sw > s.cw || bottom > 720) p15.push(`three answers open: page ${s.sw}×${s.sh}, buttons end at ${bottom}px`)
  await shot('mt15-customer-1280')
  rec('MT-15', p15, `${s.name}, three answers open at 1280×720: the buttons end at ${bottom}px and nothing scrolls`)
  for (const w of widths) {
    await viewport(w, 800)
    await sleep(120)
    const t = await state()
    if (t.sw > t.cw) p.push(`the customer screen scrolls sideways at ${w}px`)
  }
  await viewport(375, 667, true)
  await sleep(200)
  await shot('mt14-customer-375', true)
  await viewport(1280, 720)
  await ev(`document.querySelector('.decision.process').click()`)
  await quickDay(() => 'process')
  for (const w of widths) {
    await viewport(w, 800)
    await sleep(120)
    const t = await state()
    if (t.sw > t.cw) p.push(`the debrief scrolls sideways at ${w}px`)
  }
  await viewport(375, 667, true)
  await sleep(200)
  await ev('scrollTo(0, 0)')
  await shot('mt14-debrief-375', true)
  await viewport(1280, 720)
  rec('MT-14', p, `no sideways scroll on the customer screen (three answers open) or the debrief at ${widths.join(', ')} px wide. Phone emulation in Chromium, not a real phone or Firefox`)
}

// MT-16, MT-17, MT-18, MT-20
{
  await ev('localStorage.clear()')
  requests.length = 0
  consoleLines.length = 0
  await goto()
  await sleep(1200)
  const atLoad = requests.length
  await startOrAgain()
  await quickDay(wrong)
  await sleep(500)
  const origins = [...new Set(requests.map((u) => new URL(u).origin))], p = []
  if (requests.length !== atLoad) p.push(`${requests.length - atLoad} requests after the page loaded`)
  if (origins.length !== 1 || origins[0] !== new URL(url).origin) p.push(`requests went to ${origins.join(', ')}`)
  if (requests.some((u) => !new URL(u).pathname.startsWith(new URL(url).pathname))) p.push('a request left the site folder')
  rec('MT-16', p, `${atLoad} requests on load (${requests.map((u) => new URL(u).pathname.split('/').pop() || 'the page').join(', ')}), all to the site, none during a full day`)

  const st = await ev(`(async () => ({ cookie: document.cookie, local: Object.keys(localStorage), value: localStorage.getItem('hold-the-line:best-score'), session: sessionStorage.length, idb: (await indexedDB.databases()).length, fields: document.querySelectorAll('input, textarea, select, [contenteditable]').length }))()`)
  // The policy blocks fetch even to the site itself, so the page is read from the DOM here and with curl outside this script.
  const policy = await ev(`document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content ?? null`)
  const p17 = [...P.mt17]
  if (st.cookie !== '') p17.push('a cookie is set')
  if (st.session) p17.push('session storage is used')
  if (st.idb) p17.push('IndexedDB is used')
  if (st.fields) p17.push('the debrief has a field')
  if (JSON.stringify(st.local) !== '["hold-the-line:best-score"]') p17.push(`localStorage keys: ${JSON.stringify(st.local)}`)
  rec('MT-17', p17, `no cookies; localStorage holds only hold-the-line:best-score (${st.value}); session storage and IndexedDB empty; no text field on any screen`)

  rec('MT-18', [...P.mt18, ...(P.titles.size === 1 ? [] : [`tab title changed: ${[...P.titles].join(' / ')}`])], `searched the page for scam, legit, RF-, the customer's id, truth and lookAlike on the 6 customers of run A; tab title stayed "${[...P.titles][0]}"`)

  const dayLines = [...consoleLines]
  const blocked = await ev(`new Promise((res) => { let v = 'no violation event'; document.addEventListener('securitypolicyviolation', (e) => { v = e.violatedDirective }); fetch('https://example.com').then(() => res('ALLOWED'), () => setTimeout(() => res('blocked, ' + v), 150)) })`)
  const p20 = []
  if (dayLines.length) p20.push(`console during play: ${dayLines.join(' | ')}`)
  if (policy === null || !policy.includes("default-src 'none'")) p20.push(`policy meta tag: ${policy}`)
  if (!blocked.startsWith('blocked')) p20.push(`fetch to example.com was ${blocked}`)
  rec('MT-20', p20, `console empty over a full day; policy meta tag is in the page (${policy}); fetch('https://example.com') was ${blocked}`)
}

// MT-19: contrast, computed from the page's own colours.
{
  await goto()
  const a = await contrast()
  await startOrAgain()
  await sleep(650)
  for (const i of [0, 1, 2]) {
    await ev(`document.querySelectorAll('button.question')[${i}].click()`)
    await sleep(60)
  }
  const three = await ev(`(() => { ${COLOUR}
    const qs = [...document.querySelectorAll('button.question')]
    return { 'asked question': ratio(qs[0].querySelector('span')), 'locked question': ratio(qs[4].querySelector('span')), 'Hold button': ratio(document.querySelector('.decision.hold')) } })()`)
  const b = await contrast()
  await ev(`document.querySelector('.decision.hold').click()`)
  await quickDay(() => 'hold')
  const c = await contrast()
  const two = await ev(`(() => { ${COLOUR}
    return { 'RIGHT CALL': ratio(document.querySelector('.verdict-right')), 'WRONG CALL': ratio(document.querySelector('.verdict-wrong')) } })()`)
  const all = [...a, ...b, ...c], named = { ...three, ...two }
  const p = all.filter((x) => x.ratio < 4.5).map((x) => `${x.ratio}:1 for "${x.sample}"`)
  for (const [k, v] of Object.entries(named)) if (v === null || v < 4.5) p.push(`${k} is ${v}:1`)
  rec('MT-19', p, `lowest ratio of any text on the three screens: ${Math.min(...all.map((x) => x.ratio))}:1. ${Object.entries(named).map(([k, v]) => `${k} ${v}:1`).join(', ')}. Worked out from the computed colours, not with a browser's accessibility tool`)
}

// MT-22: best score.
{
  const p = []
  await ev('localStorage.clear()')
  await goto()
  if ((await state()).best !== null) p.push('a best score shows before any day')
  const dayOf = async (choose) => {
    await startOrAgain()
    await quickDay(choose)
    return deb()
  }
  const d1 = await dayOf(wrong)
  if (d1.best !== 'New best score') p.push(`first day (${d1.score}): "${d1.best}"`)
  await goto()
  const s1 = (await state()).best
  if (s1 !== `Best score: ${d1.score}`) p.push(`start screen after day 1: "${s1}"`)
  const d2 = await dayOf(right)
  if (d2.score !== '60 / 60' || d2.best !== 'New best score') p.push(`all-right day: ${d2.score}, "${d2.best}"`)
  await goto()
  const s2 = (await state()).best
  if (s2 !== 'Best score: 60 / 60') p.push(`start screen after day 2: "${s2}"`)
  const d3 = await dayOf(wrong)
  if (d3.best !== 'Best score: 60 / 60') p.push(`lower day (${d3.score}): "${d3.best}"`)
  await goto()
  const s3 = (await state()).best
  if (s3 !== 'Best score: 60 / 60') p.push(`start screen after day 3: "${s3}"`)
  rec('MT-22', p, `nothing at first; day 1 every call wrong, ${d1.score}: "${d1.best}", then "${s1}" after a reload; day 2 every call right, ${d2.score}: "${d2.best}", then "${s2}"; day 3 every call wrong, ${d3.score}: "${d3.best}"`)
}

// MT-23: stored values that must not be trusted.
{
  const p = []
  consoleLines.length = 0
  for (const v of ['999', '-10', '12.5', 'abc', '<img src=x onerror=alert(1)>']) {
    await ev(`localStorage.setItem('hold-the-line:best-score', ${JSON.stringify(v)})`)
    await goto()
    const s = await state()
    if (s.best !== null) p.push(`${v}: shows "${s.best}"`)
    if (await ev(`document.querySelectorAll('img').length`)) p.push(`${v}: an image element was made`)
    await startOrAgain()
    await sleep(300)
    if ((await scr()).top !== 'Hold the Line Customer 1 of 6') p.push(`${v}: Start did not work`)
  }
  if (dialogs.length) p.push(`a dialog opened: ${dialogs.join(', ')}`)
  if (consoleLines.length) p.push(`console: ${consoleLines.join(' | ')}`)
  rec('MT-23', p, 'five bad stored values (999, -10, 12.5, abc, an img tag): no best score, no pop-up, no console error, Start works. The Firefox part, with storage switched off, was not done')
}

// MT-5, second half: double-click Start at phone size.
{
  await ev('localStorage.clear()')
  await viewport(375, 667, true)
  await goto()
  const at = await centre('.start-button')
  await clickAt(at, 2, 80)
  await sleep(300)
  const s = await scr(), p = []
  if (s.top !== 'Hold the Line Customer 1 of 6' || s.left !== 'Questions left: 3' || s.answers.length) p.push(`after the double-click: "${s.top}", "${s.left}", ${s.answers.length} answers`)
  rec('MT-5b', p, `double-click Start the day at 375×667, real mouse, 80 ms apart; the second click landed on "${await under(at)}"`)
}

writeFileSync(`${outDir}/results.json`, JSON.stringify({ url, script: version, results: out }, null, 1))
console.log(`\n${out.filter((r) => r.ok).length} of ${out.length} passed`)
ws.close()
chrome.kill()
process.exit(0)
