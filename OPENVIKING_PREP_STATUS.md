# OpenViking Prep Status

## Completed
- Installed Python 3.11 (`/opt/homebrew/bin/python3.11`)
- Installed OpenViking (`openviking==0.1.18`)
- Created OpenViking config template at `~/.openviking/ov.conf`
- Created workspace env template: `.env.openviking.example`
- Created local OpenViking workspace dir: `openviking_workspace/`

## Pending blockers
1. API credentials not configured yet (`EMBEDDING_*`, `VLM_*` envs)
2. QMD service is currently unreachable (`http://localhost:7701/status` failed)
3. QMD startup script from bootstrap (`./scripts/start-qmd.sh`) is not present in current workspace

## Next commands (once credentials are available)
```bash
export OPENVIKING_CONFIG_FILE=~/.openviking/ov.conf
source /Users/hydralee/.openclaw/workspace/.env.openviking.example  # replace placeholders first
openviking tree /
```

## QMD verification target
```bash
curl http://localhost:7701/status
```
