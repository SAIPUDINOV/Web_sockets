const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const server = http.createServer((req, res) => {
    // Определяем, какой файл запрашивает браузер
    let filePath = '.' + req.url;
    if (filePath === './') filePath = './public/index.html';
    else filePath = './public' + req.url;

    // Определяем тип файла по расширению
    const extname = path.extname(filePath);
    let contentType = 'text/html';
    switch (extname) {
        case '.js': contentType = 'text/javascript'; break;
        case '.css': contentType = 'text/css'; break;
        case '.json': contentType = 'application/json'; break;
    }

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404);
            res.end('Файл не найден: ' + filePath);
            return;
        }
        res.writeHead(200, { 'Content-Type': contentType + '; charset=utf-8' });
        res.end(content, 'utf-8');
    });
});

const wss = new WebSocket.Server({ server });
const clients = new Set();


function broadcastOnline() {
    const msg = JSON.stringify({ type: 'online', count: clients.size });
    for (const c of clients) {
        if (c.readyState === WebSocket.OPEN) c.send(msg);
    }
}

wss.on('connection', (ws) => {
    clients.add(ws);
    broadcastOnline();                 // +1
    clients.add(ws);
    console.log('Подключен. Всего:', clients.size);


    ws.on('message', (message) => {
        const data = message.toString();
        clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(data);
            }
        });
    });

    ws.on('close', () => {
        clients.delete(ws);
        broadcastOnline();
        console.log('Отключен. Всего:', clients.size);
    });
});

server.listen(8080, () => {
    console.log('Откройте: http://localhost:8080');
});