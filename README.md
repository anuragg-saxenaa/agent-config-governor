# agent-config-governor

> Team config governance for AI coding agents. "Agent config is the new .editorconfig."

Centralizes team-wide defaults, detects drift, merges overrides, and maintains a full audit log. Works with Claude Code, Codex, Cursor, and Windsurf.

## Install

```bash
npm install -g agent-config-governor
```

## Quick Start

```bash
# Initialize a team config repo in your project
agent-config-governor init

# Pull team defaults and merge with your local overrides
agent-config-governor pull

# Push local config to team repo (with validation)
agent-config-governor push

# Detect drift from team defaults
agent-config-governor drift

# Validate local config against the team schema
agent-config-governor validate

# View config change history
agent-config-governor audit
```

## Commands

| Command | Description |
|---------|-------------|
| `init` | Initialize a team config repo in the current directory |
| `pull` | Pull team defaults and merge with local overrides |
| `push` | Push local config to team repo (with validation) |
| `validate [file]` | Validate config against team schema |
| `drift` | Show deviations from team defaults |
| `audit` | Show config change history |

## Config Structure

```
.agent-config-governor/
  config/
    teamDefaults.json      # Team-wide defaults
    local.json             # Your local overrides (merged result)
    developerOverrides/    # Per-developer overrides
    allowlists/           # Tool/data access policies
  schema/
    agent-schema.json      # JSON Schema for validation
  auditLog.jsonl           # All config changes
```

## Schema

```json
{
  "agent": "claude-code | cursor | codex | windsurf",
  "model": "string",
  "systemPrompt": "string",
  "toolAllowlist": ["string"],
  "blockedTools": ["string"],
  "maxTokens": "number",
  "temperature": "number (0–2)"
}
```

## Example

```bash
# Start fresh
agent-config-governor init

# Edit team defaults
$EDITOR .agent-config-governor/config/teamDefaults.json

# Push to team repo
agent-config-governor push

# On another machine, pull
agent-config-governor pull

# Detect drift
agent-config-governor drift
```

## License

MIT
