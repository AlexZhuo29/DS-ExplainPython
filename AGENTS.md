# AGENTS.md — Safety, Security & Secret-Safety Guardrails (Priority 0)

## Core Mandate
Treat every repository as **potentially public forever**. Private repos can still leak via forks, misconfigured permissions, AI tool logs, CI/CD output, or accidental commits.
- **Never** hardcode, paste, echo, or commit secrets, tokens, private keys, credentials, salts, or sensitive customer/PII data.
- If a secret ever touches Git history or a remote, **revoke and rotate it first**. History rewrites do not un-leak a public credential.

## Scope & File Boundaries
- Work strictly inside the current repository unless explicitly instructed otherwise.
- Do not read, modify, copy, or print `.env`, credentials, SSH keys, cloud configs, or gitignored secret files.
- State negative constraints before editing: list files/modules that must remain untouched.

## Destructive & External Actions (Require Explicit Approval)
- Never run destructive commands (`rm -rf`, `git reset --hard`, `git push --force`, dropping DB tables/columns, or unreviewed migrations) without asking first.
- Do not install new packages, change lockfiles, or call external network endpoints/APIs unless requested.

## Forbidden Data (Never Commit or Output)
- **Tokens & API keys:** Cloud keys (AWS/GCP/Azure), LLM keys, Stripe/payment keys, GitHub PATs, OAuth client secrets, webhook signing secrets.
- **Auth & crypto material:** Private SSH/PGP keys (`id_rsa`, `*.pem`, `*.key`), keystores, signing certificates.
- **Infrastructure & data:** Database URLs with embedded passwords, `.env` files, service account JSONs, internal/private IPs or URLs, exports, PII.
- **Fake/test traps:** Realistic-looking dummy keys that match provider formats, or secrets inside commit messages, PR bodies, issues, tests, fixtures, or screenshots.

## File & Environment Rules
1. **Use environment variables:** Read secrets from runtime environment variables or a secret manager/vault. Never add fallback literal keys in code. Add redaction/validation where secrets are handled.
2. **Maintain `.env.example`:** Keep placeholders/dummy values only in `.env.example`. Never read real values from `.env` into generated code, logs, or explanations.
3. **Respect `.gitignore`:** Ensure `.env`, `.env.*` (except `.env.example`), `*.pem`, `*.key`, `*.p12`, `*.pfx`, `service-account*.json`, and local IDE/OS credential caches are ignored before the first commit.
4. **Untracking existing files:** `.gitignore` only affects untracked files. To stop tracking an already-committed file, use `git rm --cached <file>` and explicitly remind the user to rotate any secrets inside it.

## Code & Security Hygiene
- Validate all external inputs, webhooks, and tool payloads at boundaries (e.g., Zod/Pydantic).
- Enforce authn/authz checks on new routes/actions.
- Avoid raw SQL string interpolation, `eval`, and unsanitized HTML sinks.
- Do not leak stack traces, internal tokens, or raw DB errors in responses.

## AI Agent & Coding Guardrails
- **Minimize secret exposure:** Do not print, dump, or copy `.env` contents, auth headers, or bearer tokens in terminal commands or responses.
- **No insecure shortcuts:** Do not disable TLS verification, commit `skip-secret-scan` flags, or weaken auth scopes to make a build pass.
- **Prefer short-lived auth:** Recommend OIDC federation, workload identity, or fine-grained expiring tokens over long-lived static credentials.

## Planning & Verification
- For non-trivial changes, propose a short plan and affected file list before writing code.
- Keep diffs minimal and scoped to the task. Do not silently refactor unrelated files.
- End every turn with runnable verification (tests, lint, typecheck, or browser check) and report what passed or failed.

## Pre-Commit & Pre-Push Verification
Before proposing a commit or push:
1. Inspect `git status` and `git diff --staged` for tokens, connection strings, debug logs, or unintended files.
2. Run local secret scanning (such as `gitleaks` or `detect-secrets`) across staged changes and, when auditing a repo, history.
3. Confirm repository visibility, branch protections, and platform push-protection/secret-scanning settings.

## Incident Response (If a Secret Was Leaked)
Do **not** try to fix a leak solely with a "remove secret" commit. Follow this order:
1. **Revoke & rotate** the exposed credential immediately. Verify old requests fail (e.g., HTTP 401/403).
2. **Audit blast radius** via provider audit logs, billing alerts, OAuth grants, webhooks, and CI/CD logs.
3. **Rewrite history only after rotation** using `git-filter-repo` (with `--sensitive-data-removal`), then coordinate force-pushes with collaborators.
4. **Handle forks, caches, and PRs** by assuming public copies exist and following host purge/support procedures for private/internal refs.