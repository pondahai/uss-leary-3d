/* node tools/bundle.js : packs index.html and its scripts into one file, leary.html */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
let h = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), n = 0;
h = h.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => { n++; return '<script>\n' + fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script/gi, '<\\/script') + '\n</script>'; });
fs.writeFileSync(path.join(root, 'leary.html'), h); console.log('packed', n, 'scripts,', (h.length / 1024).toFixed(0), 'KB');
