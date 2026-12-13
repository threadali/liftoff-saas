// PreToolUse(Bash): stop irreversible commands unless a human runs them.
import { readHookInput, block } from './lib.mjs';

const cmd = (readHookInput().tool_input?.command || '').replace(/\s+/g, ' ');

const RULES = [
  [/\brm -[a-z]*r[a-z]*f?[a-z]* (\/|~|\$HOME|\.)(\s|$)/i, 'recursive delete of a root/home/project directory'],
  [/\bgit push\b.*(--force|-f\b)(?!-with-lease)/, 'force push (use --force-with-lease on your own branch, never main)'],
  [/\bgit push\b.*\b(origin )?(main|master|production)\b/, 'direct push to a protected branch (open a PR)'],
  [/\bgit reset --hard\b.*\borigin\//, 'hard reset to remote (would discard local work)'],
  [/\b(drop (database|schema|table)|truncate table)\b/i, 'destructive SQL'],
  [/\b(dropDatabase|db\.dropDatabase|flushall|flushdb)\b/i, 'destructive datastore command'],
  [/\b(cat|less|more|head|tail|bat)\b[^|]*\.env(\.(?!example)\S+)?(\s|$)/, 'printing a real env file'],
  [/\b(printenv|env)\s*$/, 'dumping all environment variables'],
  [/\b(deploy|release)\S*\b.*\b(prod|production)\b/i, 'production deploy (ask the human to run it)'],
  [/\bmigrat\S*\b.*\b(prod|production)\b/i, 'production migration (ask the human to run it)'],
  [/curl [^|]*\|\s*(ba)?sh/, 'piping a remote script into a shell'],
];

for (const [re, why] of RULES) {
  if (re.test(cmd)) block(`Blocked by bash-guard: ${why}. If this is intended, ask the human to run it themselves.`);
}
process.exit(0);
