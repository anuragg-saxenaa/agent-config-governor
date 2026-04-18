import path from 'path';
import { findConfigDir, loadTeamDefaults, loadLocalConfig } from '../config-store.js';

interface DriftEntry {
  key: string;
  teamValue: unknown;
  localValue: unknown;
}

export async function drift(): Promise<void> {
  const configDir = findConfigDir();
  if (!configDir) {
    console.error('❌ Not in a project with .agent-config-governor. Run init first.');
    return;
  }

  const teamDefaults = loadTeamDefaults(configDir);
  const localConfig = loadLocalConfig(configDir);
  const drifts: DriftEntry[] = [];

  const teamDefaultsAny = teamDefaults as Record<string, unknown>;
  const localConfigAny = localConfig as Record<string, unknown>;

  const keys = new Set([...Object.keys(teamDefaultsAny), ...Object.keys(localConfigAny)]);
  for (const key of keys) {
    if (key === 'version') continue;
    const teamVal = teamDefaultsAny[key];
    const localVal = localConfigAny[key];
    if (JSON.stringify(teamVal) !== JSON.stringify(localVal)) {
      drifts.push({ key, teamValue: teamVal, localValue: localVal });
    }
  }

  if (drifts.length === 0) {
    console.log('✅ No drift detected. Config is in sync.');
    return;
  }

  console.log('⚠️  Drift detected:\n');
  for (const d of drifts) {
    console.log(`  🔴 ${d.key}`);
    console.log(`     Team:  ${JSON.stringify(d.teamValue)}`);
    console.log(`     Local: ${JSON.stringify(d.localValue)}`);
    console.log();
  }
}
