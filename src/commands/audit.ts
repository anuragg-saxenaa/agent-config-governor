import { readAudit } from '../auditor.js';

export async function audit(): Promise<void> {
  const entries = await readAudit(50);

  if (entries.length === 0) {
    console.log('📋 No audit entries yet.');
    return;
  }

  console.log(`📋 Last ${entries.length} config changes:\n`);
  for (const entry of entries.reverse()) {
    const date = new Date(entry.timestamp).toLocaleString();
    console.log(`  [${date}] ${entry.action} — ${entry.details ?? 'no details'}`);
  }
}
