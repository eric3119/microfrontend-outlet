const https = require('https');
const fs = require('fs');
const path = require('path');
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();

// Carrega os certificados SSL locais
const sslOptions = {
    key: fs.readFileSync(path.join(__dirname, 'key.pem')),
    cert: fs.readFileSync(path.join(__dirname, 'cert.pem'))
};

// Configuração do Proxy Reverso para o App Shell local (4200)
app.use('/', createProxyMiddleware({
    target: 'http://localhost:4200',    // Altere para https://localhost:4200 se o shell rodar com --ssl
    changeOrigin: true,
    ws: true,                           // ⚡ Essencial para o Live Reload / HMR do Angular
    secure: false,                      // Não quebra caso o destino use certificado autoassinado
    cookieDomainRewrite: 'localhost',
    autoRewrite: true,
    on: {
        error: (err, req, res) => {
            console.error('❌ Erro no Proxy:', err.message);
            if (!res.headersSent) {
                res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('502 Bad Gateway - Não foi possível conectar ao localhost:4200');
            }
        }
    }
}));

// Inicia o servidor HTTPS na porta 443
https.createServer(sslOptions, app).listen(443, () => {
    console.log('🚀 Proxy reverso HTTPS rodando em https://localhost');
    console.log('➡️  Encaminhando para http://localhost:4200');
});
