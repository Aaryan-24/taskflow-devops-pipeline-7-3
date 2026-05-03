const http = require('http');

const targetUrl = process.env.MONITOR_URL || 'http://localhost:3002/health';
const timeoutMs = Number(process.env.MONITOR_TIMEOUT_MS || 5000);

const request = http.get(targetUrl, { timeout: timeoutMs }, (response) => {
  let data = '';

  response.on('data', (chunk) => {
    data += chunk;
  });

  response.on('end', () => {
    if (response.statusCode !== 200 || !data.includes('UP')) {
      console.error(`ALERT: Health check failed. Status=${response.statusCode}. Body=${data}`);
      process.exit(1);
    }
    console.log(`Monitoring OK: Application is healthy at ${targetUrl}`);
  });
});

request.on('timeout', () => {
  console.error(`ALERT: Health check timed out after ${timeoutMs}ms`);
  request.destroy();
  process.exit(1);
});

request.on('error', (error) => {
  console.error(`ALERT: Health check error: ${error.message}`);
  process.exit(1);
});
