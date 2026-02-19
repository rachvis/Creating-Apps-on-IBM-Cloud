# Vibe or Roast ⚡ (IBM Code Engine + App Configuration)

A tiny Gen Z web app that reads an IBM Cloud App Configuration feature flag called `show_seven` and decides the page mood:

- `show_seven = true` → **Mood: Vibe** (pink + pretty)
- `show_seven = false` → **Mood: Roast** (red + spicy)

Each page refresh randomly picks a line from a preloaded sentence list.

---

## 1) Prerequisites

- [Node.js 20+](https://nodejs.org/)
- IBM Cloud account with:
  - **App Configuration** service instance
  - **Code Engine** project
- IBM Cloud CLI + Code Engine plugin:

```bash
ibmcloud plugin install code-engine
```

---

## 2) Create and configure feature flag in App Configuration

In your App Configuration instance:

1. Create a collection/environment (or use existing ones).
2. Create a feature flag named **`show_seven`**.
3. Toggle it ON for vibe mode, OFF for roast mode.

You will need these values:

- Region (`APP_CONFIG_REGION`, e.g. `us-south`)
- Service GUID (`APP_CONFIG_GUID`)
- API Key (`APP_CONFIG_API_KEY`)
- Collection ID (`APP_CONFIG_COLLECTION_ID`)
- Environment ID (`APP_CONFIG_ENVIRONMENT_ID`)
- Feature ID (`APP_CONFIG_FEATURE_ID`) → use `show_seven`

---

## 3) Local run

### Install dependencies

```bash
npm install
```

### Configure environment

A `.env` file is included with placeholders. Update it with your real App Configuration values:

```env
PORT=3000
APP_CONFIG_REGION=us-south
APP_CONFIG_GUID=REPLACE_WITH_YOUR_APP_CONFIG_GUID
APP_CONFIG_API_KEY=REPLACE_WITH_YOUR_APP_CONFIG_API_KEY
APP_CONFIG_COLLECTION_ID=REPLACE_WITH_YOUR_COLLECTION_ID
APP_CONFIG_ENVIRONMENT_ID=REPLACE_WITH_YOUR_ENVIRONMENT_ID
APP_CONFIG_ENTITY_ID=vibe-roast-user
APP_CONFIG_ENTITY_ATTRIBUTES={"platform":"web","segment":"gen-z"}
APP_CONFIG_FEATURE_ID=show_seven
SHOW_SEVEN_FALLBACK=false
```

> `SHOW_SEVEN_FALLBACK` is used when App Configuration credentials are missing or unreachable.

### Start app

```bash
npm start
```

Open: `http://localhost:3000`

### Behavior check

- Toggle `show_seven` **ON** → pink Vibe page with `Mood: Vibe`
- Toggle `show_seven` **OFF** → red Roast page with `Mood: Roast`
- Refresh repeatedly → sentence changes randomly each time.

---

## 4) Deploy to IBM Code Engine

You can deploy directly from source with `ce app create` (Code Engine builds the image for you).

### Login and target project

```bash
ibmcloud login -r us-south
ibmcloud target -g <resource-group>
ibmcloud ce project select --name <your-ce-project>
```

### Create app

From the repo root:

```bash
ibmcloud ce app create \
  --name vibe-roast-app \
  --build-source . \
  --port 3000 \
  --env-from-secret appconfig-secret
```

Before the command above, create a secret containing all env vars:

```bash
ibmcloud ce secret create --format generic --name appconfig-secret \
  --from-literal APP_CONFIG_REGION=<region> \
  --from-literal APP_CONFIG_GUID=<service-guid> \
  --from-literal APP_CONFIG_API_KEY=<api-key> \
  --from-literal APP_CONFIG_COLLECTION_ID=<collection-id> \
  --from-literal APP_CONFIG_ENVIRONMENT_ID=<environment-id> \
  --from-literal APP_CONFIG_FEATURE_ID=show_seven \
  --from-literal APP_CONFIG_ENTITY_ID=vibe-roast-user \
  --from-literal APP_CONFIG_ENTITY_ATTRIBUTES='{"platform":"web","segment":"gen-z"}' \
  --from-literal SHOW_SEVEN_FALLBACK=false
```

### Get app URL

```bash
ibmcloud ce app get --name vibe-roast-app
```

Copy the URL and open it in browser.

---

## 5) Update flag behavior without redeploy

No redeploy required. Just toggle `show_seven` in App Configuration and refresh the page.

---

## 6) Project structure

```text
.
├── Dockerfile
├── README.md
├── package.json
├── public/
│   └── styles.css
├── src/
│   ├── appConfig.js
│   └── sentences.js
└── server.js
```
