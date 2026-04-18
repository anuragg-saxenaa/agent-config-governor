import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { writeAudit } from '../auditor.js';

const AgentConfigSchema = z.object({
  agent: z.enum(['claude-code', 'cursor', 'codex', 'windsurf']).optional(),
  model: z.string().optional(),
  systemPrompt: z.string().optional(),
  toolAllowlist: z.array(z.string()).optional(),
  blockedTools: z.array(z.string()).optional(),
  maxTokens: z.number().optional(),
  temperature: z.number().optional(),
});

type AgentConfig = z.infer<typeof AgentConfigSchema>;

export async function init(): Promise<void> {
  const cwd = process.cwd();
  const configDir = path.join(cwd, '.agent-config-governor');
  const configSubDir = path.join(configDir, 'config');
  const schemaDir = path.join(configDir, 'schema');
  const overridesDir = path.join(configSubDir, 'developerOverrides');
  const allowlistsDir = path.join(configSubDir, 'allowlists');

  // Create directories
  for (const dir of [configDir, configSubDir, schemaDir, overridesDir, allowlistsDir]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  // Default team config
  const defaultTeamConfig: Record<string, unknown> = {
    version: '1.0.0',
    agentDefaults: {
      model: 'claude-sonnet-4-20250514',
      maxTokens: 4096,
      temperature: 0.7,
    },
    blockedTools: ['rm -rf /', 'format C:'],
    toolAllowlist: [],
  };

  // Write default team config
  fs.writeFileSync(
    path.join(configSubDir, 'teamDefaults.json'),
    JSON.stringify(defaultTeamConfig, null, 2)
  );

  // Write schema
  const schema = {
    $schema: 'http://json-schema.org/draft-07/schema#',
    type: 'object',
    properties: {
      agent: { type: 'string', enum: ['claude-code', 'cursor', 'codex', 'windsurf'] },
      model: { type: 'string' },
      systemPrompt: { type: 'string' },
      toolAllowlist: { type: 'array', items: { type: 'string' } },
      blockedTools: { type: 'array', items: { type: 'string' } },
      maxTokens: { type: 'number' },
      temperature: { type: 'number', minimum: 0, maximum: 2 },
    },
  };
  fs.writeFileSync(path.join(schemaDir, 'agent-schema.json'), JSON.stringify(schema, null, 2));

  // Write local config stub
  const localConfig: Partial<AgentConfig> = {};
  fs.writeFileSync(path.join(configSubDir, 'local.json'), JSON.stringify(localConfig, null, 2));

  // Write .gitignore
  fs.writeFileSync(
    path.join(configDir, '.gitignore'),
    'node_modules/\ndist/\n*.log\n'
  );

  // Init git repo
  const gitDir = path.join(configDir, '.git');
  if (!fs.existsSync(gitDir)) {
    const { execSync } = await import('child_process');
    try {
      execSync('git init', { cwd: configDir, stdio: 'ignore' });
      execSync('git remote add origin https://github.com/YOUR_ORG/YOUR_REPO.git', { cwd: configDir, stdio: 'ignore' });
    } catch {
      // git may not be available
    }
  }

  console.log(`✅ Initialized agent-config-governor at ${configDir}`);
  console.log(`   Run 'agent-config-governor pull' to fetch team defaults`);
  console.log(`   Edit config/teamDefaults.json and push with 'agent-config-governor push'`);

  await writeAudit({
    action: 'init',
    timestamp: new Date().toISOString(),
    details: `Initialized config repo at ${configDir}`,
  });
}
