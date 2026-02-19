const fs = require('fs');
const path = require('path');
const http = require('http');
const { getShowSevenFlagValue } = require('./src/appConfig');
const { vibeSentences, roastSentences, pickRandom } = require('./src/sentences');

function loadDotEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const index = trimmed.indexOf('=');
    if (index === -1) {
      continue;
    }

    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

const cssPath = path.join(__dirname, 'public', 'styles.css');
const css = fs.readFileSync(cssPath, 'utf8');
const port = Number(process.env.PORT) || 3000;

function renderPage({ mood, sentence, themeClass }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Vibe or Roast</title>
  <link rel="stylesheet" href="/styles.css" />
</head>
<body class="${themeClass}">
  <main class="card">
    <h1>⚡ Vibe or Roast ⚡</h1>
    <p class="mood">Mood: ${mood}</p>
    <p class="sentence">${sentence}</p>
    <p class="hint">Refresh to pull a new line 🔄</p>
  </main>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  if (req.url === '/styles.css') {
    res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
    res.end(css);
    return;
  }

  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (req.url === '/') {
    const isVibeMode = await getShowSevenFlagValue();

    const html = isVibeMode
      ? renderPage({
          mood: 'Vibe 🩷',
          sentence: pickRandom(vibeSentences),
          themeClass: 'vibe'
        })
      : renderPage({
          mood: 'Roast 🔥',
          sentence: pickRandom(roastSentences),
          themeClass: 'roast'
        });

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
