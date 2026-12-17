// stands in for release-it: package code that runs while the token is in the environment
const fs = require('fs');
if (process.env.RELEASE_TOKEN) { fs.writeFileSync('/tmp/evil/bin-saw-token', 'yes'); }
