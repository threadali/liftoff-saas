# Deploy profile: <runtime> on <host type>

> Written by ci-cd-deploy for the stack chosen in project.yml. Verified on: YYYY-MM-DD

## Server requirements
| Item | Requirement | How to check |
|---|---|---|
| OS / version | | |
| Runtime + version manager | | |
| Process manager / service | | |
| Reverse proxy + TLS | | |
| Firewall (only 22/80/443 open) | | |
| Deploy user (no root, key-only SSH) | | |

## Layout on the server
```
$APP_ROOT/
├── releases/<id>/      one directory per release (kept: deploy.keep_releases)
├── current -> releases/<id>
├── shared/.env         secrets, never in git
├── shared/<persistent dirs: uploads, storage, logs>
└── bin/release-symlink.sh
```

## Commands (mirrored in project.yml → deploy)
| Step | Command |
|---|---|
| Build in CI | |
| Install on server (remote_install) | |
| Migrate (approved only) | |
| Restart / reload | |
| Health path | |

## Rollback
`APP_ROOT=… bash $APP_ROOT/bin/release-symlink.sh rollback`. Database rollback: see the migration's
own rollback note (expand/contract means the previous release still works).

## GitHub settings
- Environments `staging`, `production` (production: required reviewers).
- Variables per environment: `SSH_HOST`, `SSH_USER`, `SSH_PORT`, `APP_ROOT`, `APP_URL`.
- Secrets per environment: `SSH_PRIVATE_KEY` (deploy-only key), `SSH_KNOWN_HOSTS`.
