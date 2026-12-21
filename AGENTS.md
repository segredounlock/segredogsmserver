# AGENTS.md

## Self-hosting (selfhost/)
- All install/backup/restore/update logic lives in `selfhost/lib/*.sh`; the web installer (`selfhost/management/server.mjs`) and `install.sh` only call `selfhost/bin/segredo-gsm`. Why: one engine, no duplicated logic.
- Never commit `selfhost/.env`, `selfhost/state/`, `selfhost/backups/`; secrets stay server-side and are never returned by the management API. Why: user requirement, no secret exposure.
- Restores always take a pre-restore backup and require the literal confirmation `RESTAURAR`. Why: data safety.
- Installer is token-gated (only the SHA-256 hash is stored) and locks permanently once `selfhost/state/installed.json` exists; it never creates an admin if one exists. Why: prevent takeover.
- Frontend detects self-hosted mode via `VITE_SELFHOSTED=true` (set by the Dockerfile); Lovable Cloud behaviour must stay unchanged when it is unset. Why: keep the current production app intact.
- `ai-assistant` reads `AI_GATEWAY_URL`/`AI_API_KEY`/`AI_MODEL`, falling back to the Lovable gateway. Why: portability without changing the hosted model.
- Engine tests: `bash selfhost/tests/engine.test.sh`. Release package: `selfhost/bin/build-release.sh`.
- Publish self-hosted releases through `.github/workflows/selfhost-release.yml`; use numeric semver tags matching `selfhost/VERSION` and never replace existing release assets. Why: reproducible updates without silently changing a published version.
