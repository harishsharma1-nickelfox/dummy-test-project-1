/**
 * doctor.mjs — NFXinit gate doctor
 * Checks all required tools are installed and prints install hints.
 * Usage: node scripts/gates/doctor.mjs
 */
import { toolExists } from './run.mjs';
import { loadConfig } from './detect.mjs';

const config = loadConfig();
const stack = config.stack || 'unknown';

const RESET  = '\x1b[0m';
const RED    = '\x1b[31m';
const GREEN  = '\x1b[32m';
const YELLOW = '\x1b[33m';
const CYAN   = '\x1b[36m';
const BOLD   = '\x1b[1m';

const TOOLS = [
  {
    name: 'node',
    required: true,
    hint: 'Install Node.js: https://nodejs.org/',
  },
  {
    name: 'git',
    required: true,
    hint: 'Install Git: https://git-scm.com/downloads',
  },
  {
    name: 'gitleaks',
    required: true,
    hint: [
      'Install gitleaks:',
      '  macOS:   brew install gitleaks',
      '  Windows: winget install gitleaks  OR  choco install gitleaks',
      '  Linux:   https://github.com/gitleaks/gitleaks/releases',
    ].join('\n'),
  },
  {
    name: 'gpg',
    required: false,
    hint: [
      'Install GPG for signed commits:',
      '  macOS:   brew install gnupg',
      '  Windows: https://www.gpg4win.org/',
      '  Linux:   sudo apt install gnupg  OR  sudo dnf install gnupg2',
      'Then: gpg --gen-key && git config --global user.signingkey <KEY_ID>',
    ].join('\n'),
  },
  {
    name: 'npm',
    required: stack !== 'django' && stack !== 'python',
    hint: 'Install Node.js (includes npm): https://nodejs.org/',
  },
  {
    name: 'trivy',
    required: false,
    hint: [
      'Install trivy (for Docker scanning):',
      '  macOS:   brew install trivy',
      '  Windows: winget install AquaSecurity.Trivy',
      '  Linux:   https://aquasecurity.github.io/trivy/latest/getting-started/installation/',
    ].join('\n'),
  },
  {
    name: 'pip-audit',
    required: false,
    hint: 'Install pip-audit: pip install pip-audit',
  },
];

console.log('');
console.log(`${BOLD}${CYAN}🩺 NFXinit Gate Doctor — Stack: ${stack}${RESET}`);
console.log('');

let hasErrors = false;

for (const tool of TOOLS) {
  const installed = toolExists(tool.name);
  if (installed) {
    console.log(`  ${GREEN}✅${RESET} ${tool.name}`);
  } else if (tool.required) {
    console.log(`  ${RED}❌${RESET} ${tool.name} ${RED}(REQUIRED — not found)${RESET}`);
    console.log(`     ${YELLOW}Fix:${RESET} ${tool.hint}`);
    hasErrors = true;
  } else {
    console.log(`  ${YELLOW}⚠ ${RESET} ${tool.name} ${YELLOW}(optional — not found)${RESET}`);
    console.log(`     ${YELLOW}Hint:${RESET} ${tool.hint.split('\n')[0]}`);
  }
}

console.log('');
if (hasErrors) {
  console.log(`${RED}${BOLD}Doctor found required tools missing. Install them before committing.${RESET}`);
  process.exit(1);
} else {
  console.log(`${GREEN}${BOLD}✅ All required tools are installed!${RESET}`);
}
console.log('');
