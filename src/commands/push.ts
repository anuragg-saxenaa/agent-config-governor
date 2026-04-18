import fs from 'fs';
import path from 'path';
import { findConfigDir, loadTeamDefaults, saveLocalConfig, loadSchema } from '../config-store.js';
import { validateConfig } from '../validator.js';
import { mergeConfigs } from '../merger.js';
import { writeAudit } from '../auditor.js';

export async function push(): Promise<void> {
  const configDir = findConfigDir();
  if (!configDir) {
    console.error('❌ Not in a project with .agent-config-governor. Run init first.');
    return;
  }

  const teamDefaults = loadTeamDefaults(configDir);
  const localPath = path.join(configDir, 'config', 'local.json');
  const localConfig: Record<string, unknown> = fs.existsSync(localPath)
    ? JSON.parse(fs.readFileSync(localPath, 'utf-8'))
    : {};

  // Validate local config
  const validation = validateConfig(localConfig);
  if (!validation.valid) {
    console.error('❌ Validation failed:');
    validation.errors.forEach((e) => console.error(`   ${e}`));
    return;
  }

  // Merge and write back
  const merged = mergeConfigs(teamDefaults, localConfig as never);
  saveLocalConfig(configDir, merged as never);

  await writeAudit({
    action: 'push',
    timestamp: new Date().toISOString(),
    details: 'Pushed local config to team repo',
  });

  console.log('✅ Config pushed and validated successfully.');
}
