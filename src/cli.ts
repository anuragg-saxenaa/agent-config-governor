#!/usr/bin/env node
import { Command } from 'commander';
import { init } from './commands/init.js';
import { push } from './commands/push.js';
import { pull } from './commands/pull.js';
import { validate } from './commands/validate.js';
import { drift } from './commands/drift.js';
import { audit } from './commands/audit.js';

const program = new Command();

program
  .name('agent-config-governor')
  .description('Team config governance for AI coding agents')
  .version('0.1.0');

program.command('init').description('Initialize a team config repo in current directory').action(init);
program.command('push').description('Push local config to team repo (with validation)').action(push);
program.command('pull').description('Pull team defaults + merge with local overrides').action(pull);
program.command('validate [configFile]').description('Validate config against team schema').action(validate);
program.command('drift').description('Show deviations from team defaults').action(drift);
program.command('audit').description('Show config change history').action(audit);

program.parse();
