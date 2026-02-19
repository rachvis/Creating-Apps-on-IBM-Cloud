const fs = require('fs');
const path = require('path');
const http = require('http');
require('dotenv').config();
const { AppConfiguration } = require('ibm-appconfiguration-node-sdk');

// --- Load CSS ---
const cssPath = path.join(__dirname, 'public', 'styles.css');
const css = fs.readFileSync(cssPath, 'utf8');

// --- Server port ---
const port = Number(process.env.PORT) || 3000;

// --- Initialize App Configuration SDK ---
const appConfigClient = AppConfiguration.getInstance();
async function initializeAppConfig() {
  try {
    appConfigClient.init(
      process.env.APP_CONFIG_REGION,
      process.env.APP_CONFIG_GUID,
      process.env.APP_CONFIG_API_KEY
    );
    await appConfigClient.setContext(
      process.env.APP_CONFIG_COLLECTION_ID,
      process.env.APP_CONFIG_ENVIRONMENT_ID
    );
    console.log('App Configuration initialized ✅');
  } catch (err) {
    console.warn('Failed to initialize App Configuration, will use fallback', err.message);
  }
}

// --- Cached feature flag with background refresh ---
let cachedFlag = process.env.SHOW_SEVEN_FALLBACK === 'true';

async function refreshFlag() {
  try {
    const feature = appConfigClient.getFeature(process.env.APP_CONFIG_FEATURE_ID);
    if (!feature) throw new Error('Feature not found');

    const value = feature.getCurrentValue(
      process.env.APP_CONFIG_ENTITY_ID,
      JSON.parse(process.env.APP_CONFIG_ENTITY_ATTRIBUTES || '{}')
    );
    cachedFlag = value.value === true;
    console.log('Background refresh - flag value:', cachedFlag);
  } catch (err) {
    console.warn('Background refresh failed, keeping previous value:', err.message);
  }
}

// Refresh flag every 5 seconds
setInterval(refreshFlag, 5000);

// --- Sentences ---
const vibeSentences = [
  'Main character energy detected 💅✨ — the timeline is obsessed.',
  'You are giving premium aura, no ads, just vibes 🌸😌.',
  'Your glow-up has a glow-up. Stay iconic 🔥🫶.',
  'Bestie, your confidence just raised everyones Wi‑Fi bars 📶💖.',
  'Today you are 10/10, no notes, straight slay mode 👑⚡.',
  'Your vibe is so immaculate, even Mondays are blushing 🩷🌈.',
  'Soft launch? Nah. You arere in full world-tour era 🎤✨.',
  'You walked in and the universe said: serve 💃🌟.'

];
const roastSentences = [
  'Your phone battery has more motivation than you right now 🔋😭.',
  'You are buffering in 4K while life is on live stream 🌀📉.',
  'Bestie, that decision was giving expired milk energy 🥛💀.',
  'You said new era but the plot is still in beta 🧪🤡.',
  'Your to-do list saw you and filed a missing person report 📝🚨.',
  'If delulu was a sport, you would be on the national team 🏅😵.',
  'That outfit is brave... like opening a group project alone 🎒😬.',
  'You brought chaos to a calm room like a typo in production 🧯😅.'
  
];
function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// --- Render HTML page ---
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

// --- HTTP Server ---
const server = http.createServer((req, res) => {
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
    const isVibeMode = cachedFlag; // Use cached value updated in background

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

// --- Start server ---
server.listen(port, async () => {
  await initializeAppConfig();
  await refreshFlag(); // initial fetch
  console.log(`Server listening on port ${port}`);
});
