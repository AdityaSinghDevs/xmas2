// node tools/shot.cjs "?page=1" "?page=3"  -> shots/sheet.jpg (phone + laptop). Run `npm run build` first.
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs')
;(async () => {
  const queries = process.argv.slice(2).length ? process.argv.slice(2) : ['?page=0']
  const srv = spawn('npx', ['vite', 'preview', '--port', '4199', '--strictPort'], { stdio: 'ignore', detached: true })
  await new Promise(r => setTimeout(r, 3000))
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), shots = [], errs = []
  try {
    for (const q of queries) for (const [width, height] of [[390, 844], [1440, 900]]) {
      const p = await b.newPage({ viewport: { width, height } }); p.on('pageerror', e => errs.push(e.message))
      await p.goto('http://localhost:4199/' + q); await p.waitForTimeout(+process.env.WAIT || 2500)
      shots.push((await p.screenshot({ type: 'jpeg', quality: 85 })).toString('base64')); await p.close()
    }
    const s = await b.newPage({ viewport: { width: 1100, height: 100 } })
    await s.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start">${shots.map(x => `<img style="height:520px" src="data:image/jpeg;base64,${x}">`).join('')}</body>`)
    fs.mkdirSync('shots', { recursive: true }); await s.screenshot({ path: 'shots/sheet.jpg', fullPage: true })
    console.log('shots/sheet.jpg', errs.join('\n') || 'no errors')
  } finally { await b.close(); process.kill(-srv.pid) }
})()
