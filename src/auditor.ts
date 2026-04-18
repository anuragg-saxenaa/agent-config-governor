import fs from 'fs';
import path from 'path';
import os from 'os';

export interface AuditEntry {
  action: string;
  timestamp: string;
  details?: string;
  user?: string;
  configKey?: string;
  oldValue?: unknown;
  newValue?: unknown;
  drift?: boolean;
}

function getAuditPath(): string {
  const homeDir = os.homedir();
  const auditDir = path.join(homeDir, '.agent-config-governor');
  if (!fs.existsSync(auditDir)) {
    fs.mkdirSync(auditDir, { recursive: true });
  }
  return path.join(auditDir, 'auditLog.jsonl');
}

export async function writeAudit(entry: AuditEntry): Promise<void> {
  const auditPath = getAuditPath();
  const line = JSON.stringify(entry) + '\n';
  fs.appendFileSync(auditPath, line, 'utf-8');
}

export async function readAudit(limit = 50): Promise<AuditEntry[]> {
  const auditPath = getAuditPath();
  if (!fs.existsSync(auditPath)) {
    return [];
  }
  const content = fs.readFileSync(auditPath, 'utf-8');
  const lines = content.split('\n').filter(Boolean).slice(-limit);
  return lines.map((line) => JSON.parse(line) as AuditEntry);
}
