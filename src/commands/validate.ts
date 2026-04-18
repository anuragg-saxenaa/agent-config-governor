import fs from 'fs';
import path from 'path';
import { findConfigDir, loadSchema } from '../config-store.js';
import { validateConfig } from '../validator.js';

export async function validate(configFile?: string): Promise<void> {
  const configDir = findConfigDir();
  if (!configFile && !configDir) {
    console.error('❌ No config file specified and not in a project with .agent-config-governor.');
    return;
  }

  let config: unknown;
  if (configFile) {
    if (!fs.existsSync(configFile)) {
      console.error(`❌ Config file not found: ${configFile}`);
      return;
    }
    config = JSON.parse(fs.readFileSync(configFile, 'utf-8'));
  } else {
    const localPath = path.join(configDir!, 'config', 'local.json');
    if (!fs.existsSync(localPath)) {
      console.error('❌ No local config found. Run pull first.');
      return;
    }
    config = JSON.parse(fs.readFileSync(localPath, 'utf-8'));
  }

  const result = validateConfig(config);
  if (result.valid) {
    console.log('✅ Config is valid.');
  } else {
    console.error('❌ Config validation failed:');
    result.errors.forEach((e) => console.error(`   ${e}`));
    process.exit(1);
  }
}
