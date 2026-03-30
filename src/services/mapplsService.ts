const PROXY = import.meta.env.VITE_MAPPLS_PROXY_URL ?? 'http://localhost:3001';

export interface SearchResult {
  lat: number | null;
  lng: number | null;
  name: string;
  address: string;
  eLoc: string;
}

export interface SearchSuggestion extends SearchResult {
  id: string;
  type?: string;
}

export interface Station {
  placeName: string;
  placeAddress: string;
  latitude: string;
  longitude: string;
  distance: number;
  type?: string;
}

interface SuggestedLocation {
  latitude?: string | number;
  longitude?: string | number;
  placeName?: string;
  placeAddress?: string;
  eLoc?: string;
  type?: string;
}

function parseCoordinate(value: unknown) {
  const parsed = Number.parseFloat(String(value));
  return Number.isNaN(parsed) ? null : parsed;
}

function pickBestLocation<T extends { type?: string }>(results: T[]) {
  const preferredTypes = new Set(['CITY', 'DISTRICT', 'STATE', 'VILLAGE', 'LOCALITY']);

  return results.find((result) => preferredTypes.has(String(result.type ?? '').toUpperCase()))
    ?? results[0]
    ?? null;
}

function mapSuggestion(result: SuggestedLocation, fallbackQuery: string, index: number): SearchSuggestion {
  return {
    id: String(result.eLoc ?? `${fallbackQuery}-${index}`),
    lat: parseCoordinate(result.latitude),
    lng: parseCoordinate(result.longitude),
    name: result.placeName ?? fallbackQuery,
    address: result.placeAddress ?? '',
    eLoc: result.eLoc ?? '',
    type: result.type,
  };
}

export async function searchLocationSuggestions(
  query: string,
  userLat?: number,
  userLng?: number
): Promise<SearchSuggestion[]> {
  if (!query.trim()) {
    return [];
  }

  const params = new URLSearchParams({ query: query.trim() });

  if (userLat != null && userLng != null) {
    params.set('lat', String(userLat));
    params.set('lng', String(userLng));
  }

  const requestUrl = `${PROXY}/api/search?${params.toString()}`;

  try {
    const response = await fetch(requestUrl);
    const data = await response.json();
    console.log('🔍 Search API raw response:', data);

    if (!response.ok || data?.error) {
      console.error('Search API error:', data?.error ?? response.statusText, data?.detail);
      return [];
    }

    const results = Array.isArray(data?.suggestedLocations)
      ? (data.suggestedLocations as SuggestedLocation[])
      : [];

    return results
      .slice(0, 6)
      .map((result, index) => mapSuggestion(result, query.trim(), index));
  } catch (error) {
    console.error('searchLocationSuggestions error:', error);
    return [];
  }
}

export async function searchLocation(
  query: string,
  userLat?: number,
  userLng?: number
): Promise<SearchResult | null> {
  console.log('[searchLocation] start', { query, userLat, userLng });

  if (!query.trim()) {
    console.warn('[searchLocation] aborted empty query');
    return null;
  }

  try {
    const results = await searchLocationSuggestions(query, userLat, userLng);

    if (!results.length) {
      console.warn('[searchLocation] autosuggest returned no results', { query });
      return null;
    }

    const topResult = pickBestLocation(results);
    console.log('[searchLocation] top result', topResult);

    if (!topResult) {
      return null;
    }

    if (topResult.lat == null || topResult.lng == null) {
      console.warn('[searchLocation] coordinates unavailable, returning eLoc fallback', {
        latitude: topResult.lat,
        longitude: topResult.lng,
        eLoc: topResult.eLoc,
      });
    }

    console.log('[searchLocation] resolved', topResult);
    return topResult;
  } catch (error) {
    console.error('searchLocation error:', error);
    return null;
  }
}

export async function fetchNearbyEVChargers(
  lat: number,
  lng: number,
  radiusMeters = 15000
): Promise<Station[]> {
  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    radius: String(radiusMeters),
  });

  try {
    const response = await fetch(`${PROXY}/api/nearby?${params.toString()}`);
    const data = await response.json();
    console.log('📦 Nearby result:', data);

    if (!response.ok || data?.error) {
      console.error('Nearby API error:', data?.error ?? response.statusText, data?.detail);
      return [];
    }

    return Array.isArray(data?.suggestedLocations)
      ? (data.suggestedLocations as Station[])
      : [];
  } catch (error) {
    console.error('fetchNearbyEVChargers error:', error);
    return [];
  }
}

export async function geocodeAddress(
  address: string
): Promise<SearchResult | null> {
  if (!address.trim()) {
    return null;
  }

  const params = new URLSearchParams({ address: address.trim() });

  try {
    const response = await fetch(`${PROXY}/api/geocode?${params.toString()}`);
    const data = await response.json();
    console.log('🗺️ Geocode result:', data);

    if (!response.ok || data?.error) {
      console.error('Geocode API error:', data?.error ?? response.statusText, data?.detail);
      return null;
    }

    const result = Array.isArray(data?.copResults)
      ? data.copResults[0]
      : data?.copResults;

    const lat = parseCoordinate(result?.latitude);
    const lng = parseCoordinate(result?.longitude);
    const resolved = {
      lat,
      lng,
      name: result?.formattedAddress ?? address.trim(),
      address: result?.formattedAddress ?? '',
      eLoc: result?.eLoc ?? '',
    };

    if (lat == null || lng == null) {
      console.warn('[geocodeAddress] coordinates unavailable, returning eLoc fallback', {
        latitude: result?.latitude,
        longitude: result?.longitude,
        eLoc: result?.eLoc,
      });
    }

    return resolved;
  } catch (error) {
    console.error('geocodeAddress error:', error);
    return null;
  }
}
