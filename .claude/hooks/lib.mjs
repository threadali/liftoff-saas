// Shared helpers for hooks and scripts/kit.mjs. Zero dependencies.
import { readFileSync } from 'node:fs';

export function readHookInput() {
  try { return JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { return {}; }
}

// Patterns are deliberately generic (key shapes, not vendors) so they don't go stale.
// `only` limits a pattern to matching file names (yaml values are unquoted, code is not).
export const SECRET_PATTERNS = [
  { name: 'private key block', re: /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/ },
  { name: 'live secret key (sk_live_/rk_live_ style)', re: /\b[rs]k_live_[A-Za-z0-9]{16,}/ },
  { name: 'Anthropic-style API key', re: /\bsk-ant-[A-Za-z0-9_-]{20,}/ },
  { name: 'OpenAI-style API key', re: /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}/ },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}/ },
  { name: 'AWS-style access key id', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'Slack token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'JWT-looking literal', re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
  { name: 'credentialed connection string', re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s:@\/]+:[^\s@\/]{6,}@[^\s]+/i },
  // Quoted value, any prefix: API_KEY="...", ANTHROPIC_API_KEY='...', client_secret: "..."
  { name: 'hard-coded secret assignment', re: /(?:api[_-]?key|secret|password|passwd|token)\s*[:=]\s*["'][^"'\s]{16,}["']/i },
  // Env-file style, unquoted: OPENAI_API_KEY=abc123... (needs a digit so plain words and code don't match)
  { name: 'unquoted key in env-style assignment', re: /^[ \t]*(?:export[ \t]+)?[A-Z][A-Z0-9_]*(?:API_?KEY|SECRET|PASSWORD|TOKEN)[ \t]*=[ \t]*(?=[A-Za-z0-9+\/_-]*\d)[A-Za-z0-9+\/_-]{16,}[ \t]*$/m },
  // yaml: PASSWORD: hunter2hunter2  (not ${VAR}, ${{ secrets.X }}, empty, or changeme-style placeholders)
  { name: 'unquoted secret value in yaml', only: /\.ya?ml$/i, re: /^[ \t-]*[A-Za-z0-9_]*(?:password|passwd|secret|token|api[_-]?key)[ \t]*:[ \t]*(?![$"'<{\[|>#]|(?:changeme|change[_-]me|placeholder|example|your[_-]|x{3,}|\*{3,}|null|none|todo|false|true)\b)[^\s#]{6,}[ \t]*(?:#.*)?$/im },
];

const norm = f => String(f || '').replace(/\\/g, '/');
// Exactly these two are skipped: the example env file and the pattern list itself.
const isAllowed = f => /(^|\/)\.env\.example$/.test(norm(f)) || /(^|\/)\.claude\/hooks\/lib\.mjs$/.test(norm(f));

export function findSecrets(text, file = '') {
  if (!text || isAllowed(file)) return [];
  const hits = [];
  for (const p of SECRET_PATTERNS) {
    if (p.only && !p.only.test(norm(file))) continue;
    const m = text.match(p.re);
    if (m && !/(example|placeholder|changeme|your[_-]|xxxx|<.*>)/i.test(m[0])) hits.push(p.name);
  }
  return hits;
}

export function block(msg) { process.stderr.write(msg + '\n'); process.exit(2); }
