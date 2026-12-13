// PostToolUse(Write|Edit|MultiEdit): fast, scoped feedback on the edited file.
// Uses the commands recorded in project.yml (set by kickoff). Silent until a stack exists.
// Full test suites belong in CI, not after every edit.
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { readHookInput } from './lib.mjs';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const file = readHookInput().tool_input?.file_path || '';
if (!file || /\.(md|mdx|txt|ya?ml|json|lock)$/.test(file)) process.exit(0);

const cfgPath = join(root, 'project.yml');
if (!existsSync(cfgPath)) process.exit(0);
const cfg = readFileSync(cfgPath, 'utf8');
const get = k => (cfg.match(new RegExp(`^\\s+${k}:\\s*(.+)$`, 'm'))?.[1] || '').replace(/#.*/, '').trim().replace(/^["']|["']$/g, '');

// `lint_file` may contain {file}; e.g. set by kickoff to the stack's single-file lint command.
const lintFile = get('lint_file');
const typecheck = get('typecheck');
const cmds = [];
if (lintFile && lintFile !== 'unknown') cmds.push(lintFile.replaceAll('{file}', JSON.stringify(file)));
if (typecheck && typecheck !== 'unknown' && /\.(ts|tsx|mts|cts|py|go|rs|kt|java|cs)$/.test(file)) cmds.push(typecheck);

const problems = [];
for (const c of cmds) {
  try { execSync(c, { cwd: root, stdio: 'pipe', timeout: 45_000 }); }
  catch (e) { problems.push(`$ ${c}\n${String(e.stdout || '') + String(e.stderr || '')}`.slice(0, 3000)); }
}
if (problems.length) {
  process.stderr.write(`Checks failed after editing ${file}. Fix before continuing:\n\n${problems.join('\n\n')}\n`);
  process.exit(2); // feeds the output back to Claude
}
process.exit(0);
