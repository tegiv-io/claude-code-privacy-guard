# Privacy Guard for AI Development — by Tegiv

**AI coding assistants have read access to every file on your developers' machines.** API keys, database passwords, cloud credentials, customer records — one wrong paste and that data is in an external model's context window, transmitted off your infrastructure, out of your control.

Privacy Guard eliminates that risk. It runs silently inside Claude Code, intercepts every exposure path before it reaches the AI, and does it entirely on-device — no cloud dependency, no telemetry, nothing leaving your environment.

---

## The same Tuesday morning. Two very different Fridays.

**Without Privacy Guard**

9:14am. Alex, a senior engineer, is debugging a production webhook failure. He opens Claude Code, types *"Why is my Stripe integration failing? Here's my config"* — and pastes his `.env` file. The request leaves his machine in milliseconds.

His Stripe secret key, AWS credentials, and database password are now in an external AI model's context window. Alex doesn't know. His team doesn't know. The monitoring dashboard shows nothing.

Wednesday morning — the AWS bill has a $12,000 anomaly.
Thursday — the security team is on a bridge call.
Friday — customers are being notified of a potential data exposure.

**Root cause: a developer doing his job, using a tool you gave him.**

---

**With Privacy Guard**

9:14am. Alex types the same message. Before the request leaves the machine, Privacy Guard intercepts it:

```
🛡 Blocked — 3 sensitive items detected

  STRIPE_SECRET    stripe-secret-key
  AWS_ACCESS_KEY   aws-access-key
  DATABASE_URL     generic-credential

Remove sensitive values before proceeding.
```

Alex removes the credentials and resubmits. The issue is debugged in 20 minutes.

Wednesday — the AWS bill is normal.
Thursday — the security team is not on a bridge call.
Friday — customers don't know anything happened.

**Because nothing did.**

---

## Install

```bash
# Inside Claude Code
/plugin marketplace add tegiv-io/claude-code-privacy-guard
/plugin install claude-code-privacy-guard
```

Restart Claude Code. Protection is active from that moment forward — no configuration required.

To update later:

```bash
/plugin marketplace update tegiv-io-plugins
```

---

## What Gets Protected

**Credentials & secrets** — 200+ detection signatures covering every major cloud, AI, and SaaS provider: AWS, GCP, Azure, OpenAI, Anthropic, GitHub, GitLab, Stripe, Slack, Twilio, SendGrid, and more. Also database connection strings with inline passwords, SSH/PEM/PGP private keys, JWT tokens, bearer tokens, and `.env`-style assignments in any language.

**Personal data (PII)** — Email addresses are protected by default. Credit card numbers, US Social Security Numbers, and phone numbers are available as opt-in detectors — each validated against real issuer and format rules, not just pattern-matched, so order IDs and test data don't trigger false alarms.

**All four exposure channels:**

| Channel | When it fires | What it does |
|---|---|---|
| Developer prompts | Before the message is sent | Blocks or redacts the prompt |
| File access requests | Before the AI reads a file | Denies access to credential files |
| File contents | Before any file read completes | Scans content against all 200+ rules |
| Tool & command output | After output is returned | Alerts your team, instructs the AI not to retain the value |

Fully effective in auto mode — where no human approval prompt would ever appear.

---

## Enforcement Modes

Set `mode` in your config to match your organization's risk posture:

| Mode | Behavior | Best for |
|---|---|---|
| `block` | Hard stop. Sensitive data never reaches the AI. | Regulated industries, high-security environments |
| `redact` | Blocks the original. Returns a sanitized copy developers can immediately resubmit. | Teams that need protection without productivity loss |
| `warn` | Detects and logs without interrupting the workflow. | Audit periods, policy rollout, teams building toward stricter enforcement |

---

## Configuration

Drop a `.privacy-guard.json` in a project root, or `~/.privacy-guard.json` to protect every project on the machine. No file needed to get started — defaults are production-ready out of the box.

```json
{
  "mode": "block",
  "allowedDomains": ["your-company.io"],
  "allowedValues": [],
  "allowedPatterns": [],
  "disabledRules": [],
  "piiProfile": {
    "creditCard": false,
    "ssn": false,
    "phone": false
  },
  "toolGuard": {
    "preToolUse": "ask",
    "postToolUse": "warn",
    "allowedPaths": [".env.test"]
  }
}
```

**Rules & allowlist editor** — manage detection rules and allowlists without editing JSON by hand:

```bash
npx claude-code-privacy-guard rules
```

Starts a local-only web interface at `127.0.0.1`. Every change saves automatically.

---

## Security Guarantees

- All scanning runs locally — nothing is transmitted externally
- Zero network calls, zero telemetry, zero logging of matched values
- No vendor dependency — works fully offline
- Open source and fully auditable

---

## Limitations

Privacy Guard reduces accidental exposure. It is not a sandbox and does not prevent deliberate evasion.

- Tool output cannot be rewritten — a secret that surfaces in command output is already in context. Privacy Guard alerts your team and instructs the AI not to repeat it.
- Bash scanning is heuristic — it guards against accidental credential reads, not against a determined attempt to work around it.
- Known-safe placeholder credentials (e.g. `postgres://user:password@localhost`) may still match. Add them to `allowedValues` or `allowedPatterns` in your config.

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for how to add detection rules, the `dist/` rebuild requirement, and the release process.

## License

MIT © Tegiv
