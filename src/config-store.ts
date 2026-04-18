import fs from 'fs';
import path from 'path';

export interface TeamConfig {
  version: string;
  agentDefaults?: {
    model?: string;
    maxTokens?: number;
    temperature?: number;
  };
  blockedTools?: string[];
  toolAllowlist?: string[];
  systemPrompt?: string;
  [key: string]: unknown;
}

export interface LocalConfig {
  agent?: string;
  model?: string;
  systemPrompt?: string;
  toolAllowlist?: string[];
  blockedTools?: string[];
  maxTokens?: number;
  temperature?: number;
}

export function findConfigDir(): string | null {
  let dir = process.cwd();
  for (let i = 0; i < 10; i++) {
    const configDir = path.join(dir, '.agent-config-governor');
    if (fs.existsSync(configDir)) {
      return configDir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

export function loadTeamDefaults(configDir: string): TeamConfig {
  const defaultsPath = path.join(configDir, 'config', 'teamDefaults.json');
  if (fs.existsSync(defaultsPath)) {
    return JSON.parse(fs.readFileSync(defaultsPath, 'utf-8')) as TeamConfig;
  }
  return { version: '1.0.0' };
}

export function loadLocalConfig(configDir: string): LocalConfig {
  const localPath = path.join(configDir, 'config', 'local.json');
  if (fs.existsSync(localPath)) {
    return JSON.parse(fs.readFileSync(localPath, 'utf-8')) as LocalConfig;
  }
  return {};
}

export function saveLocalConfig(configDir: string, config: LocalConfig): void {
  const localPath = path.join(configDir, 'config', 'local.json');
  fs.writeFileSync(localPath, JSON.stringify(config, null, 2));
}

export function loadSchema(configDir: string): object {
  const schemaPath = path.join(configDir, 'schema', 'agent-schema.json');
  if (fs.existsSync(schemaPath)) {
    return JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
  }
  return {};
}
