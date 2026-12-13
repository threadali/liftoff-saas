// PreToolUse(Write|Edit|MultiEdit): block writes that contain secrets or touch real env files.
import { readHookInput, findSecrets, block } from './lib.mjs';

const { tool_input: t = {} } = readHookInput();
const file = String(t.file_path || '').replace(/\\/g, '/');

if (/(^|\/)\.env(\.(?!example$)[^/]*)?$/.test(file)) {
  block(`Blocked: ${file} is a real env file. Put the variable name in .env.example and let the human set the value.`);
}

const text = [t.content, t.new_string, ...(t.edits || []).map(e => e.new_string)].filter(Boolean).join('\n');
const hits = findSecrets(text, file);
if (hits.length) {
  block(`Blocked: possible secret in ${file} (${hits.join(', ')}). Read it from an environment variable instead.`);
}
process.exit(0);
