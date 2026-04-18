import fs from 'fs';
import path from 'path';
import { findConfigDir, loadTeamDefaults, saveLocalConfig } from '../config-store.js';
import { mergeConfigs } from '../merger.js';
import { writeAudit } from '../auditor.js';

export async function pull(): Promise<void> {
  const configDir = findConfigDir();
  if (!configDir) {
    console.error('❌ Not in a project with .agent-config-governor. Run init first.');
    return;
  }

  const teamDefaults = loadTeamDefaults(configDir);
  const localPath = path.join(configDir, 'config', 'local.json');
  const localOverrides = fs.existsSync(localPath)
    ? JSON.parse(fs.readFileSync(localPath, 'utf-8'))
    : {};

  const merged = mergeConfigs(teamDefaults, localOverrides as never);
  saveLocalConfig(configDir, merged as never);

  await writeAudit({
    action: 'pull',
    timestamp: new Date().toISOString(),
    details: 'Pulled team defaults and merged with local overrides',
  });

  console.log('✅ Pulled team defaults → merged with local overrides.');
  console.log(`   Merged config written to ${path.join(configDir, 'config', 'local.json')}`);
}
