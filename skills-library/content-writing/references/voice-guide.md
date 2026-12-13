# Defining a product voice

A voice is a small set of decisions written down so every writer, human or model, makes the same ones.

## Where it lives
Put it in `project.yml` under `voice:` or in `docs/` as a short note. Keep it under 15 lines.

```yaml
voice:
  speaker: "the product, as a helpful colleague"
  reader: "small agency owners, not technical"
  tone: "warm, direct, a little dry humour, never cute on errors"
  reading_level: "grade 7 to 8"
  person: "we for the team, you for the reader"
  words_we_use: ["workspace", "client", "invite"]
  words_we_avoid: ["leverage", "seamless", "solution"]
  punctuation: "no dashes as punctuation, no semicolons, few exclamation marks"
```

## Decisions worth making
1. **Who speaks.** The founder, the team or the product. Pick one and keep it.
2. **Who listens.** One real reader with a job to do, not "users".
3. **Register.** Formal, plain, playful. Plain wins for most SaaS.
4. **Reading level.** Aim for grade 7 to 8. Short common words beat long ones.
5. **Vocabulary.** One word per concept. If the UI says "workspace", the emails do too.
6. **Humour.** Allowed in marketing and rare success moments. Never in errors, billing or security.

## Rhythm
- Vary length. Follow a long sentence with a short one.
- One idea per sentence, one purpose per paragraph.
- Start with the subject doing something. Avoid openers that delay the point.

## Concrete beats abstract
| Vague | Concrete |
|---|---|
| Save time on reporting | Weekly reports in two clicks |
| Affordable plans | From $19 a month, cancel any time |
| Fast support | Replies within four working hours |
| Enterprise-grade security | Data encrypted at rest, SSO on the Enterprise plan |

## Test a voice
Write the same message three ways: a welcome, an error, a price change. If a stranger could tell they came from the same product, the voice is working.
