// PreToolUse(Bash): stop irreversible commands until the user has explicitly approved them.
// Rules look at the command itself (its program and arguments), not at quoted text such as
// commit messages or grep patterns, and not at file paths that merely contain a word like "deploy".
import { execFileSync } from 'node:child_process';
import { readHookInput, block } from './lib.mjs';

const why = reason => block(`Blocked by bash-guard: ${reason}. Stop and get explicit approval from the user before running this.`);

// Replace the inside of quoted strings with "_" (same length) so we can split on operators safely.
function mask(s) {
  let out = '', q = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '\\' && q === '"') { out += '__'; i++; continue; }
      if (ch === q) { q = ''; out += ch; } else out += '_';
    } else { if (ch === '"' || ch === "'") q = ch; out += ch; }
  }
  return out;
}

// Split into command segments at && || ; | & newline ( ) and backticks (outside quotes). Returns raw text slices.
function segments(cmd) {
  const m = mask(cmd), out = []; let start = 0;
  const re = /&&|\|\||[;|&\n()`]/g; let x;
  while ((x = re.exec(m))) { out.push(cmd.slice(start, x.index)); start = x.index + x[0].length; }
  out.push(cmd.slice(start));
  return out.map(s => s.trim()).filter(Boolean);
}

function tokens(seg) {
  const t = []; let cur = '', q = '', has = false;
  for (let i = 0; i < seg.length; i++) {
    const ch = seg[i];
    if (q) { if (ch === q) q = ''; else if (ch === '\\' && q === '"' && i + 1 < seg.length) cur += seg[++i]; else cur += ch; }
    else if (ch === '"' || ch === "'") { q = ch; has = true; }
    else if (/\s/.test(ch)) { if (cur || has) t.push(cur); cur = ''; has = false; }
    else cur += ch;
  }
  if (cur || has) t.push(cur);
  return t;
}

const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash']);
const DB_CLIENTS = new Set(['psql', 'mysql', 'mariadb', 'sqlite3', 'sqlcmd', 'duckdb', 'mongosh', 'mongo', 'redis-cli', 'clickhouse-client', 'cockroach', 'usql', 'pgcli', 'mycli']);
const DEPLOY_TOOLS = new Set(['vercel', 'netlify', 'wrangler', 'flyctl', 'fly', 'firebase', 'heroku', 'sls', 'serverless', 'kamal', 'cap']);
const RUNNERS = new Set(['npm', 'pnpm', 'yarn', 'bun', 'npx', 'make', 'just', 'task', 'rake', 'composer', 'poetry', 'uv']);
const DESTRUCTIVE_SQL = /\b(drop\s+(database|schema|table)|truncate(\s+table)?)\b/i;
const DESTRUCTIVE_STORE = /\b(dropDatabase|flushall|flushdb)\b/i;
const PROTECTED = new Set(['main', 'master', 'production']);
const ROOTISH = new Set(['/', '/*', '~', '~/', '~/*', '$HOME', '$HOME/', '$HOME/*', '${HOME}', '.', './', '..', '../', '*', './*', '.*']);

const base = p => p.split(/[\\/]/).pop().replace(/\.(exe|cmd|bat|ps1|sh|js|mjs|py|rb)$/i, '');
const isProdToken = t => /(^|=)(prod|production)$/i.test(t) || /^--prod(uction)?$/i.test(t);

function currentBranch() {
  try {
    return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: process.env.CLAUDE_PROJECT_DIR || process.cwd(), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch { return ''; }
}

function checkSegment(raw, depth) {
  let t = tokens(raw);
  const envTokens = []; while (t.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(t[0])) envTokens.push(t.shift());
  while (t.length && ['sudo', 'time', 'nohup', 'command', 'exec', 'nice'].includes(t[0])) t.shift();
  if (!t.length) return;
  const prog = base(t[0]).toLowerCase(), args = t.slice(1);
  const flags = args.filter(a => a.startsWith('-')), pos = args.filter(a => !a.startsWith('-'));

  // sh -c "<command>" / eval: check what is inside
  if (depth < 3 && (SHELLS.has(prog) || prog === 'eval')) {
    const i = args.indexOf('-c'); const inner = prog === 'eval' ? args.join(' ') : (i >= 0 ? args[i + 1] : '');
    if (inner) checkCommand(inner, depth + 1);
  }

  // recursive delete of root, home, project or wildcard
  if (prog === 'rm') {
    const recursive = flags.some(f => /^--recursive$/.test(f) || /^-[a-zA-Z]*[rR][a-zA-Z]*$/.test(f));
    if (recursive && pos.some(p => ROOTISH.has(p) || /^[A-Za-z]:[\\/]?$/.test(p))) why('recursive delete of a root, home or project directory');
  }

  if (prog === 'git') {
    const rest = args.slice(); let i = 0;
    while (i < rest.length && rest[i].startsWith('-')) i += /^-[cC]$/.test(rest[i]) ? 2 : 1;
    const sub = rest[i], sargs = rest.slice(i + 1), sflags = sargs.filter(a => a.startsWith('-')), spos = sargs.filter(a => !a.startsWith('-'));
    if (sub === 'push') {
      if (sflags.some(f => f === '-f' || f === '--force' || /^-[a-eg-zA-Z]*f[a-zA-Z]*$/.test(f)) || spos.some(a => a.startsWith('+')))
        why('force push (use --force-with-lease on your own branch, never main)');
      const refs = spos.slice(1).flatMap(a => a.replace(/^\+/, '').split(':')).map(a => a.replace(/^refs\/heads\//, ''));
      if (refs.some(r => PROTECTED.has(r))) why('direct push to a protected branch (open a PR)');
      if (spos.length <= 1 || spos.slice(1).includes('HEAD')) {
        const b = currentBranch();
        if (PROTECTED.has(b)) why(`push while on the protected branch "${b}" (switch to a feature branch and open a PR)`);
      }
    }
    if (sub === 'reset' && sflags.includes('--hard') && spos.some(a => /^origin\//.test(a))) why('hard reset to remote (would discard local work)');
  }

  // printing a real env file
  if (['cat', 'less', 'more', 'head', 'tail', 'bat', 'type'].includes(prog) && pos.some(p => /(^|[\\/])\.env(\.(?!example$)[^\\/]*)?$/.test(p))) why('printing a real env file');
  if ((prog === 'printenv' || prog === 'env') && !pos.length) why('dumping all environment variables');

  // destructive SQL / datastore commands: typed directly, or sent to a database client
  if (/^(drop|truncate)$/i.test(prog) && DESTRUCTIVE_SQL.test(raw)) why('destructive SQL');
  if (DB_CLIENTS.has(prog)) {
    if (DESTRUCTIVE_SQL.test(raw)) why('destructive SQL');
    if (DESTRUCTIVE_STORE.test(raw)) why('destructive datastore command');
  }

  // production deploy / migration: the command itself must be a deploy/migrate command
  const prod = [...envTokens, ...args].some(isProdToken);
  if (prod) {
    const script = RUNNERS.has(prog) ? args.filter(a => !a.startsWith('-') && !isProdToken(a)).slice(0, 3).join(' ') : '';
    const name = RUNNERS.has(prog) ? script : base(t[0]);
    if (/^(\S+\s+)?(deploy|release)/i.test(name) || /(^|\s)(deploy|release)\S*/i.test(script) || (!RUNNERS.has(prog) && /^(deploy|release)/i.test(base(t[0]))) || DEPLOY_TOOLS.has(prog))
      why('production deploy');
    if (/migrat/i.test(RUNNERS.has(prog) ? script : args.slice(0, 3).join(' ') + ' ' + base(t[0]))) why('production migration');
  }
}

function checkCommand(cmd, depth = 0) {
  const flat = mask(cmd);
  if (/curl [^|]*\|\s*(ba)?sh/.test(flat)) why('piping a remote script into a shell');
  for (const seg of segments(cmd)) checkSegment(seg, depth);
  // data piped into a database client: echo "DROP TABLE x" | psql
  const segs = segments(cmd);
  if (segs.length > 1 && segs.some(s => DB_CLIENTS.has(base(tokens(s)[0] || '').toLowerCase())) && (DESTRUCTIVE_SQL.test(cmd) || DESTRUCTIVE_STORE.test(cmd))) why('destructive SQL');
}

checkCommand(readHookInput().tool_input?.command || '');
process.exit(0);
