import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = Number.parseInt(process.env.PORT ?? '3001', 10);
const MAPPLS_KEY = process.env.MAPPLS_KEY ?? '';
const SEARCH_BASE = 'https://search.mappls.com/search';

app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:5173'],
  methods: ['GET'],
}));

app.use(express.json());

function ensureMapplsKey(response: express.Response) {
  if (MAPPLS_KEY.trim()) {
    return true;
  }

  response.status(500).json({ error: 'MAPPLS_KEY is not configured on the server' });
  return false;
}

function parseJsonSafely(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function withAccessToken(params: Record<string, string>) {
  return new URLSearchParams({
    access_token: MAPPLS_KEY,
    ...params,
  });
}

app.get('/health', (_request, response) => {
  response.json({
    status: 'ok',
    mappls_key_set: Boolean(MAPPLS_KEY.trim()),
  });
});

app.get('/api/search', async (request, response) => {
  if (!ensureMapplsKey(response)) {
    return;
  }

  const query = String(request.query.query ?? '').trim();
  const lat = String(request.query.lat ?? '').trim();
  const lng = String(request.query.lng ?? '').trim();

  if (!query) {
    response.status(400).json({ error: 'query is required' });
    return;
  }

  const params = withAccessToken({
    query,
    region: 'IND',
    ...(lat && lng ? { location: `${lat},${lng}` } : {}),
  });

  const url = `${SEARCH_BASE}/places/autosuggest/json?${params.toString()}`;
  console.log('-> Search:', url);

  try {
    const upstream = await fetch(url);
    const text = await upstream.text();
    console.log('<- Search response status:', upstream.status);
    console.log('<- Search response body:', text.slice(0, 300));

    if (!upstream.ok) {
      response.status(upstream.status).json({
        error: `Mappls Search API returned ${upstream.status}`,
        detail: text,
      });
      return;
    }

    response.json(parseJsonSafely(text) ?? { raw: text });
  } catch (error) {
    console.error('Search proxy error:', error);
    response.status(500).json({ error: 'Search request failed' });
  }
});

app.get('/api/nearby', async (request, response) => {
  if (!ensureMapplsKey(response)) {
    return;
  }

  const lat = String(request.query.lat ?? '').trim();
  const lng = String(request.query.lng ?? '').trim();
  const radius = String(request.query.radius ?? '15000').trim();

  if (!lat || !lng) {
    response.status(400).json({ error: 'lat and lng are required' });
    return;
  }

  const params = withAccessToken({
    keywords: 'EV Charging Station',
    refLocation: `${lat},${lng}`,
    radius,
    region: 'IND',
    sortBy: 'dist:asc',
  });

  const url = `${SEARCH_BASE}/places/nearby/json?${params.toString()}`;
  console.log('-> Nearby:', url);

  try {
    const upstream = await fetch(url);
    const text = await upstream.text();
    console.log('<- Nearby response status:', upstream.status);
    console.log('<- Nearby response body:', text.slice(0, 300));

    if (!upstream.ok) {
      response.status(upstream.status).json({
        error: `Mappls Nearby API returned ${upstream.status}`,
        detail: text,
      });
      return;
    }

    response.json(parseJsonSafely(text) ?? { raw: text });
  } catch (error) {
    console.error('Nearby proxy error:', error);
    response.status(500).json({ error: 'Nearby request failed' });
  }
});

app.get('/api/geocode', async (request, response) => {
  if (!ensureMapplsKey(response)) {
    return;
  }

  const address = String(request.query.address ?? '').trim();

  if (!address) {
    response.status(400).json({ error: 'address is required' });
    return;
  }

  const params = withAccessToken({
    address,
    region: 'IND',
  });

  const url = `${SEARCH_BASE}/address/geocode?${params.toString()}`;
  console.log('-> Geocode:', url);

  try {
    const upstream = await fetch(url);
    const text = await upstream.text();
    console.log('<- Geocode response status:', upstream.status);
    console.log('<- Geocode response body:', text.slice(0, 300));

    if (!upstream.ok) {
      response.status(upstream.status).json({
        error: `Mappls Geocode API returned ${upstream.status}`,
        detail: text,
      });
      return;
    }

    response.json(parseJsonSafely(text) ?? { raw: text });
  } catch (error) {
    console.error('Geocode proxy error:', error);
    response.status(500).json({ error: 'Geocode request failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Evee proxy server running on port ${PORT}`);
  console.log(`Mappls key set: ${Boolean(MAPPLS_KEY.trim())}`);
});
