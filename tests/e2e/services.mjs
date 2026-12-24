// Stands in for GlitchTip during the browser tests: keeps what it gets and shows it at /received.
import { createServer } from 'node:http';

const received = [];

createServer(async (request, response) => {
  if (request.url === '/received') {
    response.setHeader('content-type', 'application/json').end(JSON.stringify(received));
    return;
  }
  let body = '';
  for await (const part of request) body += part;
  if (request.method === 'POST') received.push({ url: request.url, body });
  response.end();
}).listen(Number(process.env.PORT), '127.0.0.1');
