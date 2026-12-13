// Shared helpers for hooks and scripts/kit.mjs. Zero dependencies.
import { readFileSync } from 'node:fs';

export function readHookInput() {
  try { return JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { return {}; }
}

// Patterns are deliberately generic (key shapes, not vendors) so they don't go stale.
export const SECRET_PATTERNS = [
  { name: 'private key block', re: /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/ },
  { name: 'live secret key (sk_live_/rk_live_ style)', re: /\b[rs]k_live_[A-Za-z0-9]{16,}/ },
  { name: 'AWS-style access key id', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'Slack token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'JWT-looking literal', re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
  { name: 'credentialed connection string', re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s:@\/]+:[^\s@\/]{6,}@[^\s]+/i },
  { name: 'hard-coded secret assignment', re: /\b(?:api[_-]?key|secret|password|passwd|token)\b\s*[:=]\s*["'][^"'\s]{16,}["']/i },
];

const ALLOW = /(\.env\.example|\.md|\.mdx|SECRET_PATTERNS|lib\.mjs)$/;

export function findSecrets(text, file = '') {
  if (!text || ALLOW.test(file)) return [];
  const hits = [];
  for (const p of SECRET_PATTERNS) {
    const m = text.match(p.re);
    if (m && !/(example|placeholder|changeme|your[_-]|xxxx|<.*>)/i.test(m[0])) hits.push(p.name);
  }
  return hits;
}

export function block(msg) { process.stderr.write(msg + '\n'); process.exit(2); }
