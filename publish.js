/* Builds, tests and publishes every site in one step.
     node publish.js --check   build and test, then list what would change; nothing is committed or sent
     node publish.js           the same, then publish and wait until each site is live
   Commit your own changes on main first. This only commits the generated files.
   The Telugu site is served from this repository. Each other edition is served from its own repository, named after its key in site.js and
   kept in a folder beside this one (it is cloned if missing). Nothing is sent anywhere until every site has been built, tested and committed. */
const { spawnSync, spawn } = require('child_process'), fs = require('fs'), path = require('path');
const HERE = __dirname, check = process.argv.includes('--check'), stop = m => { console.error('\nStopped: ' + m + '\nNothing was published.'); process.exit(1); };
const git = (dir, ...a) => { const r = spawnSync('git', a, { cwd: dir, encoding: 'utf8' }); if (r.status !== 0) stop(`git ${a[0]} failed in ${path.basename(dir)}\n${(r.stderr || r.error || '').toString().trim()}`); return r.stdout.replace(/\s+$/, ''); };
const run = f => new Promise(done => { let out = ''; const p = spawn(process.execPath, [path.join(HERE, f)], { cwd: HERE }); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', code => done({ f, code, out })); });
const changed = dir => git(dir, 'status', '--porcelain').split('\n').filter(Boolean).map(l => l.slice(3)), wait = ms => new Promise(r => setTimeout(r, ms));
const brief = l => { const p = l.filter(f => f.startsWith('festivals/')).length; return [...l.filter(f => !f.startsWith('festivals/')), p && (l.includes('festivals/') ? 'the festival pages' : `${p} festival pages`)].filter(Boolean).join(', '); };
const unlike = other => a => !fs.existsSync(path.join(other, a.f)) || !fs.readFileSync(path.join(a.dir, a.f)).equals(fs.readFileSync(path.join(other, a.f)));

/** The repository must be on main, with nothing new on GitHub that is missing here. */
function ready(dir, name) {
  if (git(dir, 'branch', '--show-current') !== 'main') stop(`${name} is not on main.`);
  const empty = !git(dir, 'ls-remote', 'origin', 'main'); if (empty) return;
  git(dir, 'fetch', '-q', 'origin', 'main');
  if (git(dir, 'rev-list', '--count', 'HEAD..FETCH_HEAD') !== '0') stop(`GitHub has newer changes to ${name}. Run "git pull" in ${dir} first.`);
}

(async () => {
  const sites = fs.readdirSync(path.join(HERE, 'src/editions')).map(ed => ({ ed, ...require(`./src/editions/${ed}/site.js`) })), home = sites.find(s => s.ed === 'telugu'), others = sites.filter(s => s !== home);
  const MADE = ['index.html', 'sw.js', 'manifest.webmanifest', 'preview.png', 'places.txt', 'sitemap.xml'], isMade = f => MADE.includes(f) || f.startsWith('festivals/');
  ready(HERE, home.key);
  const mine = changed(HERE).filter(f => !isMade(f)); if (mine.length && !check) stop(`these changes are not committed yet:\n  ${mine.join('\n  ')}`);

  console.log('Building'); const built = await run('build.js'); if (built.code) stop('the build failed.\n' + built.out);
  console.log('Testing'); const tests = await Promise.all(['test.js', 'test-traditional.js', 'test-kannada.js', 'test-pages.js'].map(run)), bad = tests.filter(t => t.code);
  if (bad.length) stop(bad.map(t => `${t.f} failed.\n${t.out.trim().split('\n').slice(-15).join('\n')}`).join('\n\n'));
  tests.forEach(t => console.log('  ' + t.f + ': passed'));

  home.dir = HERE; home.files = changed(HERE).filter(isMade);
  const origin = git(HERE, 'remote', 'get-url', 'origin');
  for (const s of others) {
    s.dir = path.join(HERE, '..', s.key); const out = path.join(HERE, 'out', s.ed), made = fs.readdirSync(out, { recursive: true }).filter(f => fs.statSync(path.join(out, f)).isFile()).map(f => ({ dir: out, f }));
    if (!fs.existsSync(s.dir)) { console.log(`Fetching ${s.key}`); git(path.join(HERE, '..'), 'clone', '-q', origin.replace(/[^/:]+?(\.git)?$/, s.key + '$1'), s.key); }
    ready(s.dir, s.key); if (changed(s.dir).length) stop(`${s.dir} has changes that did not come from here:\n  ${changed(s.dir).join('\n  ')}`);
    s.files = made.filter(unlike(s.dir)).map(a => a.f); s.out = out;
  }
  const ahead = s => git(s.dir, 'ls-remote', 'origin', 'main').split(/\s/)[0] !== git(s.dir, 'rev-parse', 'HEAD');
  console.log(); for (const s of sites) { s.send = s.files.length > 0 || ahead(s); console.log(`${s.key}: ${s.files.length ? 'will change ' + brief(s.files) : s.send ? 'commits already made here will be sent' : 'no change'}`); }
  if (check) { if (home.files.length) git(HERE, 'checkout', '--', ...home.files.filter(f => git(HERE, 'ls-files', f))); console.log('\nCheck only. Nothing was published.'); return; }
  if (!sites.some(s => s.send)) { console.log('\nBoth sites are already up to date.'); return; }

  // commit everywhere first, so a problem in one site leaves the others unpublished
  const about = git(HERE, 'log', '-1', '--format=%s'), who = ['user.name', 'user.email'].flatMap(k => ['-c', `${k}=${git(HERE, 'config', k)}`]);
  for (const s of sites) if (s.files.length) { if (s.out) s.files.forEach(f => { fs.mkdirSync(path.dirname(path.join(s.dir, f)), { recursive: true }); fs.copyFileSync(path.join(s.out, f), path.join(s.dir, f)); }); git(s.dir, 'add', '--', ...s.files); git(s.dir, ...who, 'commit', '-q', '-m', s === home ? 'Rebuild the site' : about); }
  for (const s of sites) if (s.send) { const r = spawnSync('git', ['push', '-q', 'origin', 'main'], { cwd: s.dir, encoding: 'utf8' }); s.sent = r.status === 0; console.log(s.sent ? `Sent ${s.key}` : `COULD NOT SEND ${s.key}. Run this again.\n${r.stderr.trim()}`); }

  console.log('\nWaiting for GitHub Pages, usually a minute or two');
  await Promise.all(sites.filter(s => s.sent).map(async s => {
    const want = fs.readFileSync(path.join(s.dir, 'index.html'), 'utf8');
    for (let i = 0; i < 30; i++) { const got = await fetch(`${s.url}?check=${Date.now()}`).then(r => r.text()).catch(() => ''); if (got === want) { console.log(`Live: ${s.url}`); return; } await wait(6000); }
    console.log(`Not live yet: ${s.url}\n  Look at the Actions tab of that repository on GitHub.`); process.exitCode = 1;
  }));
  if (sites.some(s => s.send && !s.sent)) process.exitCode = 1;
})();
