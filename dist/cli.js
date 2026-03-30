#!/usr/bin/env node
import { Command } from 'commander';
import { initCommand, cleanCommand, doctorCommand } from './commands/index.js';
const program = new Command();
program
    .name('init-claude')
    .description('CLI tool to generate Claude Code permissions configuration')
    .version('0.1.0');
program
    .addCommand(initCommand)
    .addCommand(cleanCommand)
    .addCommand(doctorCommand);
program.parse();
//# sourceMappingURL=cli.js.map