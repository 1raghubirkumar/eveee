/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { geocodeAddress, searchLocation, type SearchResult } from '@/services/mapplsService';

interface Coords {
  lat: number;
  lng: number;
}

export type LocationStatus = 'idle' | 'loading' | 'active';

interface SearchContextType {
  triggerSearch: (query: string) => Promise<void>;
  resolveSelectedLocation: (result: SearchResult) => void;
  clearSearchError: () => void;
  resolvedCoords: Coords | null;
  resolvedName: string;
  resolvedPin: string;
  resolvedRequestId: number;
  isSearching: boolean;
  searchError: string;
  requestCurrentLocation: () => void;
  locationRequestId: number;
  locationStatus: LocationStatus;
  setLocationStatus: (status: LocationStatus) => void;
}

const Ctx = createContext<SearchContextType | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [resolvedCoords, setResolvedCoords] = useState<Coords | null>(null);
  const [resolvedName, setResolvedName] = useState('');
  const [resolvedPin, setResolvedPin] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [locationRequestId, setLocationRequestId] = useState(0);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle');
  const [resolvedRequestId, setResolvedRequestId] = useState(0);

  const resolveSelectedLocation = useCallback((result: SearchResult) => {
    const coords = result.lat != null && result.lng != null
      ? { lat: result.lat, lng: result.lng }
      : null;

    setResolvedCoords(coords);
    setResolvedName(result.name || result.address || 'Selected Location');
    setResolvedPin(result.eLoc);
    setSearchError('');
    setResolvedRequestId((previous) => previous + 1);

    console.log('[resolveSelectedLocation] state updated', {
      resolvedCoords: coords,
      resolvedName: result.name,
      resolvedPin: result.eLoc,
    });
  }, []);

  const clearSearchError = useCallback(() => {
    setSearchError('');
  }, []);

  const triggerSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      console.warn('[triggerSearch] ignored empty query');
      return;
    }

    console.log('[triggerSearch] start', { query });
    setIsSearching(true);
    setSearchError('');

    try {
      let result = await searchLocation(query);
      console.log('[triggerSearch] result', result);

      if (!result) {
        console.log('[triggerSearch] autosuggest empty, trying geocode fallback', { query });
        const coords = await geocodeAddress(query);

        if (coords) {
          result = coords;
        }
      }

      if (result) {
        resolveSelectedLocation(result);
      } else {
        console.warn('[triggerSearch] no result found', { query });
        setSearchError(
          `Location "${query}" not found. Try a more specific name like "New Delhi", "Mumbai", or "Samalkha Haryana".`
        );
      }
    } catch (error) {
      console.error('[triggerSearch] failed', error);
      setSearchError('Search failed. Check that the proxy server is running on port 3001.');
    } finally {
      setIsSearching(false);
      console.log('[triggerSearch] complete', { query });
    }
  }, [resolveSelectedLocation]);

  const value = useMemo<SearchContextType>(() => ({
    triggerSearch,
    resolveSelectedLocation,
    clearSearchError,
    resolvedCoords,
    resolvedName,
    resolvedPin,
    isSearching,
    searchError,
    requestCurrentLocation: () => {
      setLocationRequestId((previous) => previous + 1);
    },
    locationRequestId,
    resolvedRequestId,
    locationStatus,
    setLocationStatus,
  }), [
    clearSearchError,
    isSearching,
    locationRequestId,
    locationStatus,
    resolveSelectedLocation,
    resolvedCoords,
    resolvedName,
    resolvedPin,
    resolvedRequestId,
    searchError,
    triggerSearch,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSearch = () => {
  const context = useContext(Ctx);
  if (!context) {
    throw new Error('Must be inside SearchProvider');
  }
  return context;
};
