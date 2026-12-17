#!/usr/bin/env node
// Liftoff SaaS CLI — zero dependencies, Node 18+.
// node scripts/kit.mjs help
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, rmSync, cpSync, chmodSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { execSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { findSecrets } from '../.claude/hooks/lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIB = join(ROOT, 'skills-library');
const REG_PATH = join(LIB, 'registry.json');
const ACTIVE = join(ROOT, '.claude', 'skills');
// Always installed: the two workflow skills, the writing-code skills and the two structure skills. Everything else is fetched on demand.
const CORE = ['kickoff', 'skill-manager', 'feature-builder', 'code-review', 'structure-audit', 'structure-fix', 'plain-to-spec'];
const PROJECT = join(ROOT, 'project.yml');
const BLUEPRINT = join(ROOT, 'templates', 'blueprint.json');

const c = { b: s => `\x1b[1m${s}\x1b[0m`, d: s => `\x1b[2m${s}\x1b[0m`, g: s => `\x1b[32m${s}\x1b[0m`, y: s => `\x1b[33m${s}\x1b[0m`, r: s => `\x1b[31m${s}\x1b[0m` };
const die = m => { console.error(c.r('✖ ') + m); process.exit(1); };
const readJSON = p => JSON.parse(readFileSync(p, 'utf8'));
const writeJSON = (p, o) => writeFileSync(p, JSON.stringify(o, null, 2) + '\n');

// ---------- args ----------
const argv = process.argv.slice(2);
const flags = {}; const pos = [];
const BOOL = new Set(['dry-run', 'local', 'brief', 'installed', 'list', 'staged', 'history', 'verbose', 'help']);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) {
    const body = a.slice(2); const eq = body.indexOf('=');
    if (eq >= 0) flags[body.slice(0, eq)] = body.slice(eq + 1);
    else flags[body] = !BOOL.has(body) && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  } else pos.push(a);
}

// ---------- registry & upstream ----------
function registry() { if (!existsSync(REG_PATH)) die('skills-library/registry.json is missing.'); return readJSON(REG_PATH); }

// Skills source: KIT_UPSTREAM (env) first, then registry.json "upstream" (pinned to the public template).
function resolveUpstream(reg) {
  return process.env.KIT_UPSTREAM || reg.upstream || null;
}

// "owner/repo" of this checkout's git origin, or null.
function originSlug() {
  try {
    const url = execSync('git remote get-url origin', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return url.match(/github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?\/?$/)?.[1] || null;
  } catch { return null; }
}

function skillFiles(id) {
  const dir = join(LIB, id); const out = [];
  const walk = d => readdirSync(d).forEach(f => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : out.push(relative(dir, p).split(sep).join('/')); });
  if (existsSync(dir)) walk(dir);
  return out.sort();
}

// ---------- project.yml helpers (tiny, line-based on purpose) ----------
function setListLine(key, values) {
  if (!existsSync(PROJECT)) return;
  const y = readFileSync(PROJECT, 'utf8');
  const re = new RegExp(`^(\\s*${key}:\\s*)\\[.*\\](.*)$`, 'm');
  if (re.test(y)) writeFileSync(PROJECT, y.replace(re, `$1[${values.join(', ')}]$2`));
}
function getListLine(key) {
  if (!existsSync(PROJECT)) return [];
  const m = readFileSync(PROJECT, 'utf8').match(new RegExp(`^\\s*${key}:\\s*\\[(.*)\\]`, 'm'));
  return m ? m[1].split(',').map(s => s.trim()).filter(Boolean) : [];
}
const installed = () => existsSync(ACTIVE) ? readdirSync(ACTIVE).filter(d => existsSync(join(ACTIVE, d, 'SKILL.md'))) : [];
const syncInstalledToProject = () => setListLine('installed', installed());

// ---------- skills ----------
function description(id) {
  const e = registry().skills.find(s => s.id === id);
  return e?.description || '';
}

function score(skill, text) {
  const t = ` ${text.toLowerCase()} `; let s = 0; const hits = [];
  const has = k => new RegExp(`(^|[^a-z0-9])${k.toLowerCase().replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}s?([^a-z0-9]|$)`).test(t);
  for (const k of skill.triggers || []) if (has(k)) { s += k.includes(' ') ? 3 : 2; hits.push(k); }
  for (const w of skill.id.split('-')) if (w.length > 3 && has(w)) s += 1;
  return { s, hits };
}

async function fetchText(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.text();
}

async function download(reg, entry, dest) {
  // Only a pinned upstream is used for downloads: a project's own git origin holds a stale copy.
  const up = resolveUpstream(reg); if (!up) throw new Error('skills source unknown (registry.json upstream is empty; set KIT_UPSTREAM)');
  const files = entry.files?.length ? entry.files : ['SKILL.md'];
  const got = [];
  for (const f of files) got.push([f, await fetchText(`https://raw.githubusercontent.com/${up}/${reg.ref || 'main'}/skills-library/${entry.id}/${f}`)]);
  rmSync(dest, { recursive: true, force: true });             // replace atomically-ish only after all files fetched
  for (const [f, txt] of got) { mkdirSync(dirname(join(dest, f)), { recursive: true }); writeFileSync(join(dest, f), txt); }
  return `${files.length} file(s) from ${up}@${reg.ref || 'main'}`;
}

// Source order: upstream (always the latest) → local skills-library (offline fallback, or --local).
async function addSkill(reg, id, { force = false } = {}) {
  const entry = reg.skills.find(s => s.id === id);
  const plugin = (reg.plugins || []).find(p => p.id === id);
  if (!entry && plugin) {
    console.log(c.b(`${plugin.name}`) + c.d(`  github.com/${plugin.repo} · ${plugin.status}`));
    console.log('  A Rank Arrow skill set. It is coming soon and cannot be installed yet. Continue with the built-in skills for now.');
    return;
  }
  if (!entry) return console.log(c.y(`? unknown skill "${id}" — see: skills list`));
  const dest = join(ACTIVE, id);
  if (!force && existsSync(join(dest, 'SKILL.md'))) return console.log(c.d(`= ${id} already installed (skills update ${id} to refresh)`));
  const local = existsSync(join(LIB, id, 'SKILL.md'));
  if (!flags.local) {
    try { const how = await download(reg, entry, dest); console.log(c.g(`${force ? '↻' : '+'} ${id}`) + c.d(`  (${how})`)); return deps(entry); }
    catch (e) {
      if (!local) die(`${id}: ${e.message} — check your network, that upstream is correct, and that the repo is public`);
      if (!addSkill.warned) console.log(c.y(`! download unavailable (${e.message.split(' for ')[0]}) — using local skills-library`));
      addSkill.warned = true;
    }
  }
  if (!local) die(`${id}: no local copy (library pruned) — drop --local to download`);
  rmSync(dest, { recursive: true, force: true }); cpSync(join(LIB, id), dest, { recursive: true });
  console.log(c.g(`+ ${id}`) + c.d('  (local skills-library)')); deps(entry);
}
function deps(entry) {
  for (const dep of entry?.requires || []) if (!installed().includes(dep)) console.log(c.d(`  note: ${entry.id} works best with ${dep} — add it if not decided yet`));
}

async function cmdSkills() {
  const reg = registry(); const sub = pos[1];
  const byPhase = p => reg.skills.filter(s => !p || s.phase === p);
  const ids = () => flags.phase ? byPhase(flags.phase).map(s => s.id) : pos.slice(2);

  if (!sub || sub === 'list') {
    const inst = installed();
    for (const ph of reg.phases) {
      const list = byPhase(ph).filter(s => !flags.installed || inst.includes(s.id));
      if (flags.phase && flags.phase !== ph || !list.length) continue;
      console.log('\n' + c.b(ph.toUpperCase()));
      for (const s of list) console.log(`  ${inst.includes(s.id) ? c.g('●') : c.d('○')} ${s.id.padEnd(22)} ${c.d(description(s.id).slice(0, 90))}`);
    }
    if (!flags.phase && !flags.installed && reg.plugins?.length) {
      console.log('\n' + c.b('PLUGINS ON DEMAND') + c.d('  (installed inside Claude Code when asked for)'));
      for (const p of reg.plugins) console.log(`  ${c.d('◇')} ${p.id.padEnd(22)} ${c.d(p.description.slice(0, 90))}`);
    }
    console.log(c.d(`\n● installed (${inst.length})   core always on: ${CORE.join(', ')}`));
    return;
  }
  if (sub === 'suggest') {
    const text = pos.slice(2).join(' ');
    let ranked = byPhase(flags.phase).map(s => ({ ...s, ...score(s, text) }));
    if (text) ranked = ranked.filter(s => s.s > 0).sort((a, b) => b.s - a.s);
    const inst = installed();
    const plug = text ? (reg.plugins || []).map(p => ({ ...p, ...score(p, text) })).filter(p => p.s > 0).sort((a, b) => b.s - a.s) : [];
    if (!ranked.length && !plug.length) return console.log('No keyword match. Read `skills list` descriptions and pick by judgement.');
    if (plug.length) {
      console.log(c.b('Rank Arrow skill sets (coming soon):'));
      for (const p of plug) console.log(`  ${c.y('plugin   ')} ${p.id.padEnd(22)} ${c.d('matched: ' + p.hits.join(', '))}  →  node scripts/kit.mjs skills add ${p.id}`);
      if (!ranked.length) return;
      console.log('');
    }
    console.log(c.b(`Suggested for: ${text || 'phase ' + flags.phase}`));
    for (const s of ranked.slice(0, Number(flags.limit) || 8))
      console.log(`  ${inst.includes(s.id) ? c.g('installed') : c.y('add      ')} ${s.id.padEnd(22)} ${c.d(s.hits?.length ? 'matched: ' + s.hits.join(', ') : s.phase)}`);
    const toAdd = ranked.slice(0, Number(flags.limit) || 8).filter(s => !inst.includes(s.id)).map(s => s.id);
    if (toAdd.length) console.log(c.d(`\n  node scripts/kit.mjs skills add ${toAdd.join(' ')}`));
    return;
  }
  if (sub === 'add') {
    const list = ids(); if (!list.length) die('Name skills or use --phase <phase>.');
    for (const id of list) await addSkill(reg, id);
    syncInstalledToProject();
    const n = installed().length - CORE.length;
    if (n > 8) console.log(c.y(`! ${n} project skills active. Consider removing ones not needed for the current work.`));
    console.log(c.d('Restart Claude Code or run /skills if new skills do not appear yet.'));
    return;
  }
  if (sub === 'update') {
    const list = pos.slice(2).length ? pos.slice(2) : installed().filter(id => reg.skills.some(s => s.id === id));
    for (const id of list) await addSkill(reg, id, { force: true });
    syncInstalledToProject(); return;
  }
  if (sub === 'remove') {
    const keep = String(flags.keep || '').split(',').filter(Boolean);
    for (const id of ids()) {
      if (CORE.includes(id) || keep.includes(id)) continue;
      if (existsSync(join(ACTIVE, id))) { rmSync(join(ACTIVE, id), { recursive: true, force: true }); console.log(c.y(`- ${id}`)); }
    }
    syncInstalledToProject(); return;
  }
  die(`unknown: skills ${sub}`);
}

// ---------- scaffold ----------
function cmdScaffold() {
  if (!existsSync(BLUEPRINT)) die('templates/blueprint.json is missing.');
  const bp = readJSON(BLUEPRINT);
  if (flags.list || (!pos[1] && !flags.profile)) {
    console.log(c.b('Modules')); for (const [k, m] of Object.entries(bp.modules)) console.log(`  ${k.padEnd(20)} ${c.d(m.purpose)}`);
    console.log(c.b('\nProfiles')); for (const [k, v] of Object.entries(bp.profiles)) console.log(`  ${k.padEnd(14)} ${c.d(v.join(', '))}`);
    return;
  }
  const mods = new Set(pos.slice(1));
  for (const p of String(flags.profile || '').split(',').filter(Boolean)) {
    if (!bp.profiles[p]) die(`unknown profile ${p}`); bp.profiles[p].forEach(m => mods.add(m));
  }
  const done = [];
  const dry = !!flags['dry-run'];
  for (const m of mods) {
    const mod = bp.modules[m]; if (!mod) { console.log(c.y(`? unknown module ${m} — add it to templates/blueprint.json or create the folder directly`)); continue; }
    const made = [];
    for (const d of mod.dirs || []) { const p = join(ROOT, d); if (!existsSync(p)) { made.push(d + '/'); if (!dry) { mkdirSync(p, { recursive: true }); writeFileSync(join(p, '.gitkeep'), ''); } } }
    for (const [file, tpl] of Object.entries(mod.files || {})) {
      const p = join(ROOT, file); if (existsSync(p)) continue;
      made.push(file); if (dry) continue;
      mkdirSync(dirname(p), { recursive: true });
      const title = file.split('/').pop().replace(/\.\w+$/, '').replace(/[-_]/g, ' ').replace(/^\w/, x => x.toUpperCase());
      let body;
      if (tpl === 'stub') body = `# ${title}\n\nUnknown — fill in from verified information only.\n`;
      else if (tpl.startsWith('inline:')) body = tpl.slice(7);
      else if (tpl.startsWith('skill:')) {   // a file shipped inside a skill (installed copy first, then the local library)
        const rel = tpl.slice(6); const src = [join(ACTIVE, rel), join(LIB, rel)].find(existsSync);
        if (!src) { console.log(c.y(`? ${file}: run "skills add ${rel.split('/')[0]}" first, then scaffold again`)); continue; }
        body = readFileSync(src, 'utf8');
      }
      else { const src = join(ROOT, 'templates', tpl); body = existsSync(src) ? readFileSync(src, 'utf8') : `# ${title}\n\nUnknown — fill in.\n`; }
      writeFileSync(p, body); if (p.endsWith('.sh')) chmodSync(p, 0o755);
    }
    if (!dry) done.push(m);
    console.log((dry ? c.y(`~ ${m}`) : c.g(`+ ${m}`)) + c.d(`  ${mod.purpose}`));
    if (dry || flags.verbose) made.forEach(f => console.log(c.d(`    ${f}`)));
  }
  if (dry) return console.log(c.d('\nDry run — nothing written. Rename/skip freely; the blueprint is a menu, not a standard.'));
  setListLine('modules', [...new Set([...getListLine('modules'), ...done])]);
}

// ---------- gap register (built vs spec) ----------
const GAP_STATES = ['usable', 'partial', 'backend only', 'missing'];
function gapCounts() {
  const p = join(ROOT, 'docs', 'GAP-REGISTER.md'); if (!existsSync(p)) return null;
  const n = Object.fromEntries(GAP_STATES.map(s => [s, 0]));
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    if (!line.startsWith('|') || /^\|[\s|:-]+\|?\s*$/.test(line)) continue;
    const cell = line.split('|').map(x => x.replace(/\*/g, '').trim().toLowerCase()).find(x => GAP_STATES.includes(x));
    if (cell) n[cell]++;
  }
  return n;
}

// ---------- status (lifecycle, gaps, next steps) ----------
function cmdStatus() {
  const y = existsSync(PROJECT) ? readFileSync(PROJECT, 'utf8') : '';
  const status = y.match(/^status:\s*(\S+)/m)?.[1] || 'unknown';
  const review = y.match(/^review_mode:\s*(\S+)/m)?.[1] || 'lean';
  const level = y.match(/^level:\s*(\S+)/m)?.[1] || 'unknown';
  const bp = existsSync(BLUEPRINT) ? readJSON(BLUEPRINT) : { gates: {} };
  const mods = getListLine('modules');
  const unknowns = (y.match(/:\s*unknown\b/g) || []).length;
  const gaps = gapCounts(); const open = gaps ? gaps.partial + gaps['backend only'] + gaps.missing : 0;
  if (flags.brief) {   // one line for the SessionStart hook
    const missing = Object.entries(bp.gates || {}).filter(([k]) => !k.startsWith('_')).flatMap(([, ps]) => ps).filter(p => !existsSync(join(ROOT, p))).length;
    return console.log(`[kit] phase: ${status} · level: ${level} · review: ${review} · skills: ${installed().length} · unknown fields: ${unknowns}${status === 'uninitialized' ? ' · run the kickoff skill' : ` · missing artifacts: ${missing} (kit status)`}${gaps ? ` · open gaps: ${open}` : ''}`);
  }
  console.log(`${c.b('Phase')}: ${status}   ${c.b('Level')}: ${level}   ${c.b('Review mode')}: ${review}   ${c.b('Unknown fields in project.yml')}: ${unknowns}`);
  console.log(`${c.b('Modules')}: ${mods.join(', ') || 'none yet'}   ${c.b('Skills')}: ${installed().join(', ')}`);
  if (gaps) console.log(`${c.b('Gap register')}: ${GAP_STATES.map(s => `${gaps[s]} ${s}`).join(' · ')}${open ? c.y(`   ${open} not usable yet, report them before saying done`) : ''}`);
  for (const [phase, paths] of Object.entries(bp.gates || {})) {
    if (phase.startsWith('_')) continue;
    console.log('\n' + c.b(phase.toUpperCase()));
    for (const p of paths) console.log(`  ${existsSync(join(ROOT, p)) ? c.g('✓') : c.d('·')} ${p}`);
  }
  const next = status === 'uninitialized' ? 'Ask Claude: kickoff'
    : `node scripts/kit.mjs skills suggest --phase ${({ discovery: 'discover', foundation: 'foundation', build: 'build', quality: 'quality', launch: 'ship', operate: 'ship' })[status] || 'build'}`;
  console.log(c.d(`\nNext: ${next}`));
}

// ---------- stale (requirement dependents older than their requirement) ----------
function lastChange(rel) {
  const git = args => { try { return execFileSync('git', args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
  if (git(['status', '--porcelain', '--', rel])) return Date.now();           // edited, not committed yet
  const ct = Number(git(['log', '-1', '--format=%ct', '--', rel]));
  return ct ? ct * 1000 : statSync(join(ROOT, rel)).mtimeMs;
}
function cmdStale() {
  let files;
  try { files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.md'], { cwd: ROOT }).toString().split('\n').filter(Boolean); }
  catch { die('stale needs a git repository (it compares last-commit dates)'); }
  let docs = 0, bad = 0;
  for (const src of files) {
    if (src.startsWith('templates/') || src.startsWith('skills-library/') || !existsSync(join(ROOT, src))) continue;
    const md = readFileSync(join(ROOT, src), 'utf8');
    const sec = md.match(/^##+\s+Dependents map\s*$([\s\S]*?)(?=^##?\s|(?![\s\S]))/m); if (!sec) continue;
    const deps = [...new Set(sec[1].split('\n').filter(l => l.startsWith('|')).flatMap(l => [...l.matchAll(/`([^`]+)`/g)].map(m => m[1].trim())))];
    docs++; const srcTime = lastChange(src);
    console.log(c.b(src) + c.d(`  ${new Date(srcTime).toISOString().slice(0, 10)}`));
    if (!deps.length) { console.log(c.y('  ! dependents map lists no paths (put each path in backticks)')); bad++; continue; }
    for (const d of deps) {
      if (!existsSync(join(ROOT, d))) { console.log(c.r(`  ✖ ${d}: missing`)); bad++; continue; }
      const dt = lastChange(d);
      if (dt < srcTime) { console.log(c.y(`  ! ${d}: older than its requirement (${new Date(dt).toISOString().slice(0, 10)}), update it or confirm it still holds`)); bad++; }
      else console.log(c.g(`  ✓ ${d}`));
    }
  }
  if (!docs) return console.log(c.d('No document has a "Dependents map" section yet (see templates/docs/prd.md).'));
  if (bad) { console.log(c.y(`\n${bad} dependent(s) to update or confirm before calling the work done.`)); process.exit(1); }
  console.log(c.g('\n✓ every dependent is at least as new as its requirement'));
}

// ---------- git hooks (deterministic, outside Claude too) ----------
function cmdHooks() {
  if (pos[1] !== 'install') die('usage: hooks install');
  const dir = join(ROOT, '.git', 'hooks'); if (!existsSync(dir)) die('not a git repository (run git init first)');
  const pre = `#!/bin/sh\n# installed by kit: block secrets and real env files in commits\nnode scripts/kit.mjs secrets --staged || { echo "Commit blocked. Remove the secret (use an env var) and retry."; exit 1; }\n`;
  const push = `#!/bin/sh\n# installed by kit: warn before pushing to protected branches\nwhile read local_ref local_sha remote_ref remote_sha; do\n  case "$remote_ref" in refs/heads/main|refs/heads/master|refs/heads/production)\n    printf "Pushing directly to %s. Continue? [y/N] " "\${remote_ref#refs/heads/}"; read ans < /dev/tty; [ "$ans" = y ] || exit 1;; esac\ndone\n`;
  for (const [name, body] of [['pre-commit', pre], ['pre-push', push]]) {
    const f = join(dir, name);
    if (existsSync(f) && !readFileSync(f, 'utf8').includes('installed by kit')) { cpSync(f, f + '.bak'); console.log(c.y(`! existing ${name} hook saved as ${name}.bak`)); }
    writeFileSync(f, body); chmodSync(f, 0o755);
  }
  console.log(c.g('✓ git pre-commit (secret scan) and pre-push (protected branch warning) installed'));
}

// ---------- get (read a value from project.yml, for CI and scripts) ----------
function cmdGet() {
  const key = pos[1]; if (!key) die('usage: get <section.key>   e.g. get commands.build');
  const [sec, k] = key.split('.'); const lines = readFileSync(PROJECT, 'utf8').split('\n');
  let inSec = !k; let val = null;
  for (const l of lines) {
    if (/^\S/.test(l)) inSec = l.startsWith(sec + ':');
    const m = inSec && l.match(new RegExp(`^\\s+${k || sec}:\\s*(.*)$`));
    if (m) { val = m[1].replace(/\s+#.*$/, '').trim().replace(/^["']|["']$/g, ''); break; }
  }
  if (val === null || val === '' || val === 'unknown' || val === 'null') { if (flags.default !== undefined) return console.log(flags.default); process.exit(3); }
  console.log(val);
}

// ---------- secrets ----------
function cmdSecrets() {
  const files = execSync(flags.staged ? 'git diff --cached --name-only --diff-filter=ACM' : 'git ls-files', { cwd: ROOT }).toString().split('\n').filter(Boolean);
  let bad = 0;
  for (const f of files) {
    if (/(^|\/)\.env(\.(?!example$).*)?$/.test(f) || /\.(pem|key)$/.test(f)) { console.log(c.r(`✖ ${f}: credential file is tracked`)); bad++; continue; }
    let txt; try { txt = flags.staged ? execFileSync('git', ['show', ':' + f], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString() : readFileSync(join(ROOT, f), 'utf8'); } catch { continue; }
    if (txt.length > 2_000_000) continue;
    const hits = findSecrets(txt, f); if (hits.length) { console.log(c.r(`✖ ${f}: ${hits.join(', ')}`)); bad++; }
  }
  if (flags.history) {
    const log = execSync('git log -p --all --no-color -U0', { cwd: ROOT, maxBuffer: 512 * 1024 * 1024 }).toString();
    const hits = findSecrets(log.split('\n').filter(l => l.startsWith('+')).join('\n'));
    if (hits.length) { console.log(c.r(`✖ git history: ${hits.join(', ')} — rotate the secret, then rewrite history if needed`)); bad++; }
  }
  if (bad) process.exit(1); console.log(c.g('✓ no secrets found') + c.d(flags.history ? ' (files + history)' : ' (tracked files)'));
}

// ---------- registry sync / doctor / upstream / prune ----------
function cmdRegistrySync() {
  const reg = registry(); const dirs = readdirSync(LIB).filter(d => existsSync(join(LIB, d, 'SKILL.md')));
  for (const s of reg.skills) if (dirs.includes(s.id)) {
    s.description = (readFileSync(join(LIB, s.id, 'SKILL.md'), 'utf8').match(/^description:\s*(.+)$/m)?.[1] || '').trim();
    s.files = skillFiles(s.id);
  }
  writeJSON(REG_PATH, reg); console.log(c.g(`✓ registry files synced for ${dirs.length} skills`));
}

function cmdDoctor() {
  let problems = 0; const warn = m => { console.log(c.y('! ') + m); }; const err = m => { console.log(c.r('✖ ') + m); problems++; }; const ok = m => console.log(c.g('✓ ') + m);
  const [maj] = process.versions.node.split('.').map(Number); maj >= 18 ? ok(`node ${process.versions.node}`) : err('Node 18+ required');
  const reg = registry(); const dirs = existsSync(LIB) ? readdirSync(LIB).filter(d => existsSync(join(LIB, d, 'SKILL.md'))) : [];
  const ids = reg.skills.map(s => s.id);
  if (dirs.length) {
    for (const d of dirs) if (!ids.includes(d)) err(`skills-library/${d} has no registry entry`);
    for (const id of ids) if (!dirs.includes(id)) err(`registry entry ${id} has no folder`);
    for (const d of dirs) {
      const md = readFileSync(join(LIB, d, 'SKILL.md'), 'utf8');
      const name = md.match(/^name:\s*(.+)$/m)?.[1]?.trim(); const desc = md.match(/^description:\s*(.+)$/m)?.[1]?.trim() || '';
      if (name !== d) err(`${d}: frontmatter name "${name}" must equal folder name`);
      if (!desc || desc.length > 1024) err(`${d}: description missing or > 1024 chars`);
      const s = reg.skills.find(x => x.id === d);
      if (s && (JSON.stringify(s.files || []) !== JSON.stringify(skillFiles(d)) || s.description !== desc)) err(`${d}: registry index out of date — run: node scripts/kit.mjs registry sync`);
    }
    if (!problems) ok(`skills-library: ${dirs.length} skills, registry consistent`);
  } else ok('skills-library pruned — skills download from upstream on demand (index: registry.json)');
  reg.upstream ? ok(`skills source: ${reg.upstream}`) : err('registry.json has no upstream (skills cannot be downloaded)');
  ok(`active skills: ${installed().join(', ') || 'none'}`);
  for (const core of CORE) if (!installed().includes(core)) err(`core skill ${core} missing from .claude/skills`);
  const status = existsSync(PROJECT) ? readFileSync(PROJECT, 'utf8').match(/^status:\s*(\S+)/m)?.[1] : null;
  status ? ok(`project status: ${status}${status === 'uninitialized' ? c.d('  → ask Claude to run the kickoff skill') : ''}`) : err('project.yml missing');
  const lvl = existsSync(PROJECT) ? readFileSync(PROJECT, 'utf8').match(/^level:\s*(\S+)/m)?.[1] : null;
  if (!lvl) err('project.yml has no level field (solo | teams | enterprise | unknown)');
  else if (!['solo', 'teams', 'enterprise', 'unknown'].includes(lvl)) err('project.yml level must be solo, teams, enterprise or unknown (found: ' + lvl + ')');
  else ok('growth level: ' + lvl);
  const review = existsSync(PROJECT) ? readFileSync(PROJECT, 'utf8').match(/^\s*review_by:\s*(\d{4}-\d{2}-\d{2})/m)?.[1] : null;
  if (review && new Date(review) < new Date()) warn(`stack review date ${review} has passed — re-run stack-selector for painful layers`);
  if (problems) process.exit(1);
}

function cmdSetUpstream() {
  const slug = pos[1]; if (!/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(slug || '')) die('usage: set-upstream <owner/repo>');
  const reg = registry(); reg.upstream = slug; if (flags.ref) reg.ref = flags.ref; writeJSON(REG_PATH, reg); console.log(c.g(`✓ upstream = ${slug}@${reg.ref}`));
}

async function cmdPrune() {
  const reg = registry();
  const up = resolveUpstream(reg); if (!up) die('Skills source unknown, so the local copies are kept.');
  if ((originSlug() || '').toLowerCase() === up.toLowerCase()) die(`This checkout's origin is the skills source (${up}), so it is the template itself. Nothing was deleted.`);
  // A project made from the template inherits the marker; its origin is not the template, so drop it.
  if (existsSync(join(ROOT, '.template-root'))) rmSync(join(ROOT, '.template-root'));
  try { await fetchText(`https://raw.githubusercontent.com/${up}/${reg.ref || 'main'}/skills-library/stack-selector/SKILL.md`); }
  catch (e) { die(`Test download from ${up} failed (${e.message.split(' for ')[0]}), so the local copies are kept. Nothing was deleted.`); }
  for (const d of readdirSync(LIB)) if (d !== 'registry.json') rmSync(join(LIB, d), { recursive: true, force: true });
  console.log(c.g('✓ skills-library pruned') + c.d(` — skills now download from ${up} when added`));
}


// Files that only serve the template's GitHub page. A new project does not need them.
const PAGE_ONLY = ['CODE_OF_CONDUCT.md', 'SECURITY.md', 'CONTRIBUTING.md', '.github/ISSUE_TEMPLATE', '.github/PULL_REQUEST_TEMPLATE.md', '.template-root',
  'docs/assets/structure.svg', 'docs/assets/how-it-works.svg', 'docs/assets/plain-to-spec.svg', 'docs/assets/safety.svg', 'docs/assets/windows.svg'];

function cmdInitProject() {
  const reg = registry(); const up = resolveUpstream(reg) || '';
  if (up && (originSlug() || '').toLowerCase() === up.toLowerCase()) die('This checkout is the template itself, so nothing was changed.');
  const readme = join(ROOT, 'README.md');
  if (existsSync(readme) && !readFileSync(readme, 'utf8').includes('liftoff-saas/generate')) { console.log(c.d('Already set up as your own project. Nothing to do.')); return; }
  const dry = flags['dry-run']; const done = [];
  for (const p of PAGE_ONLY) { const full = join(ROOT, p); if (existsSync(full)) { if (!dry) rmSync(full, { recursive: true, force: true }); done.push('remove ' + p); } }
  const assets = join(ROOT, 'docs/assets'); if (!dry && existsSync(assets) && readdirSync(assets).length === 0) rmSync(assets, { recursive: true });
  const lic = join(ROOT, 'LICENSE');
  if (existsSync(lic) && readFileSync(lic, 'utf8').includes('Ali Sheikh')) { if (!dry) { writeFileSync(join(ROOT, 'TEMPLATE-LICENSE'), readFileSync(lic, 'utf8')); rmSync(lic); } done.push('LICENSE -> TEMPLATE-LICENSE (the template credit stays with your copy; pick your own licence)'); }
  const name = ROOT.split(/[\\/]/).filter(Boolean).pop();
  if (!dry) writeFileSync(readme, `# ${name}\n\nWhat it does: Unknown (kickoff fills this in).\n\n## Run it\n\nCommands live in \`CLAUDE.md\` once the stack is chosen. \`node scripts/kit.mjs status\` shows where the project stands.\n\n---\n\nStarted from [Liftoff SaaS](https://github.com/threadali/liftoff-saas).\n`);
  done.push('README.md -> a short README for your own product');
  for (const d of done) console.log((dry ? c.d('  would ') : c.g('  ✓ ')) + d);
  console.log(dry ? c.d('Dry run, nothing changed.') : c.g('✓ Template page files removed. This is now your project.'));
}

function help() {
  console.log(`${c.b('Liftoff SaaS — kit')}
  status [--brief]                     phase, artifacts present/missing per phase, gap register counts, next step
  stale                                list requirement dependents older than their requirement (Dependents map)
  doctor                               check template health and project status
  hooks install                        git pre-commit secret scan + pre-push protected-branch warning
  get <section.key> [--default v]      read a value from project.yml (used by CI/scripts)
  skills list [--phase P] [--installed]
  skills suggest "<task>" [--phase P]  rank skills for a task
  skills add <id...> | --phase P [--local]   download latest into .claude/skills
  skills update [id...]                re-download installed skills (latest upstream)
  skills remove <id...> | --phase P [--keep a,b]
  scaffold [--list] | <module...> | --profile saas[,ai,...] [--dry-run]
  secrets [--staged|--history]         scan files, staged changes or git history for secrets
  registry sync                        refresh per-skill file lists (template maintainers)
  set-upstream <owner/repo> [--ref main]   (override the skills source; KIT_UPSTREAM env also works)
  prune-library                        keep only the index; skill bodies download on demand
  init-project [--dry-run]             remove the template's GitHub page files and give you your own README`);
}

const cmds = { status: cmdStatus, stale: cmdStale, hooks: cmdHooks, get: cmdGet, doctor: cmdDoctor, skills: cmdSkills, scaffold: cmdScaffold, secrets: cmdSecrets, 'set-upstream': cmdSetUpstream, 'prune-library': cmdPrune, 'init-project': cmdInitProject, registry: () => pos[1] === 'sync' ? cmdRegistrySync() : help(), help };
await (cmds[pos[0]] || help)();
