const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const testFiles = fs.readdirSync(__dirname)
    .filter(file => file.endsWith('.test.js'))
    .sort();
let failed = false;
for (const file of testFiles) {
    console.log(`\n=== ${file} ===`);
    const result = spawnSync(process.execPath, [path.join(__dirname, file)], { stdio: 'inherit' });
    if (result.error) {
        console.error(result.error);
        failed = true;
    } else if (result.status !== 0) {
        console.error(`GAGAL: ${file} (exit ${result.status})`);
        failed = true;
    }
}
console.log(`\nSelesai: ${testFiles.length} berkas tes; ${failed ? 'ada kegagalan' : 'semua lulus'}.`);
if (failed) process.exitCode = 1;
