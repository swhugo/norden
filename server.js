const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3003;
const ROOT = __dirname;
const FILES = new Set(['index.html', 'style.css', 'app.js', 'data.js', 'games.js', 'other-apps.js']);
const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8'
};

http.createServer((req, res) => {
    let name;
    try {
        name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\//, '') || 'index.html';
    } catch (e) { name = ''; }
    if (!FILES.has(name)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('404 Not found');
    }
    fs.readFile(path.join(ROOT, name), (err, content) => {
        if (err) { res.writeHead(404); return res.end('404 Not found'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(name)] });
        res.end(content);
    });
}).listen(PORT, () => console.log('Norden running on http://localhost:' + PORT));
