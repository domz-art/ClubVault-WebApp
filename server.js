const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const app = require('./index');

const PORT = process.env.PORT || 3000;
const HTTPS_PORT = process.env.HTTPS_PORT || 3443;

const options = {
  key: fs.readFileSync(path.join(__dirname, 'certs', 'key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'certs', 'cert.pem')),
};

https.createServer(options, app).listen(HTTPS_PORT, () => {
  console.log(`ClubVault is running on https://localhost:${HTTPS_PORT}`);
});

http
  .createServer((req, res) => {
    res.writeHead(301, { Location: `https://localhost:${HTTPS_PORT}${req.url}` });
    res.end();
  })
  .listen(PORT, () => {
    console.log(`HTTP on port ${PORT} redirects to HTTPS`);
  });