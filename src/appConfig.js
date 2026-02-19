const IAM_URL = 'https://iam.cloud.ibm.com/identity/token';

function getFallbackValue() {
  return String(process.env.SHOW_SEVEN_FALLBACK).toLowerCase() === 'true';
}

function parseEntityAttributes(rawAttributes) {
  if (!rawAttributes) {
    return {};
  }

  try {
    return JSON.parse(rawAttributes);
  } catch {
    return {};
  }
}

async function getIamToken(apiKey) {
  const body = new URLSearchParams({
    grant_type: 'urn:ibm:params:oauth:grant-type:apikey',
    apikey: apiKey
  });

  const response = await fetch(IAM_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body
  });

  if (!response.ok) {
    throw new Error(`IAM token request failed: ${response.status}`);
  }

  const data = await response.json();
  return data.access_token;
}

function buildEvaluationUrl() {
  if (process.env.APP_CONFIG_FLAG_EVALUATION_URL) {
    return process.env.APP_CONFIG_FLAG_EVALUATION_URL;
  }

  const region = process.env.APP_CONFIG_REGION;
  const guid = process.env.APP_CONFIG_GUID;
  const collectionId = process.env.APP_CONFIG_COLLECTION_ID;
  const environmentId = process.env.APP_CONFIG_ENVIRONMENT_ID;
  const featureId = process.env.APP_CONFIG_FEATURE_ID;

  if (!region || !guid || !collectionId || !environmentId || !featureId) {
    return null;
  }

  return `https://${guid}.${region}.apprapp.cloud.ibm.com/apprapp/feature/v1/instances/${guid}/collections/${collectionId}/environments/${environmentId}/features/${featureId}/evaluations`;
}

async function getShowSevenFlagValue() {
  const url = buildEvaluationUrl();
  const apiKey = process.env.APP_CONFIG_API_KEY;

  if (!url || !apiKey) {
    return getFallbackValue();
  }

  try {
    const token = await getIamToken(apiKey);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        entityId: process.env.APP_CONFIG_ENTITY_ID || 'vibe-roast-user',
        entityAttributes: parseEntityAttributes(process.env.APP_CONFIG_ENTITY_ATTRIBUTES)
      })
    });

    if (!response.ok) {
      throw new Error(`Feature evaluation failed: ${response.status}`);
    }

    const data = await response.json();
    if (typeof data?.enabled === 'boolean') {
      return data.enabled;
    }

    if (typeof data?.value === 'boolean') {
      return data.value;
    }

    return getFallbackValue();
  } catch (error) {
    console.warn(`Falling back to SHOW_SEVEN_FALLBACK (${error.message})`);
    return getFallbackValue();
  }
}

module.exports = { getShowSevenFlagValue };
