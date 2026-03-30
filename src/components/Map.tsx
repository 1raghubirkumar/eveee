import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { useSearch } from '@/context/SearchContext';
import { useMapplsLoader } from '@/hooks/useMapplsLoader';
import { fetchNearbyEVChargers, type Station } from '@/services/mapplsService';
import { mockStations, type MockStation } from '@/data/mockStations';
import MapplsAutocompleteInput from './MapplsAutocompleteInput';

interface Location {
  lat: number;
  lng: number;
}

interface Connector {
  id: string;
  station_id: string;
  connector_type: string;
  power_output: number;
  available: boolean;
  created_at: string;
}

export interface EVStation {
  id: string;
  name: string;
  location: Location;
  rating: number;
  total_reviews: number;
  address: string;
  price_per_kwh: number;
  available: boolean;
  connectors: Connector[];
  distance?: number;
  isOpen?: boolean;
}

interface MapComponentProps {
  onStationsUpdate?: (stations: EVStation[]) => void;
  onSearchingChange?: (isSearching: boolean) => void;
  onHighlightedStationChange?: (id: string | null) => void;
  onBookStation?: (station: EVStation) => void;
}

const DEFAULT_CENTER = { lat: 28.9931, lng: 76.9507 };
const DEFAULT_RADIUS = 15000;

function parseMapCoordinate(value: unknown) {
  const parsed = Number.parseFloat(String(value));
  return Number.isNaN(parsed) ? null : parsed;
}

function isStationAvailable(seed: string) {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash) % 100 >= 35;
}

function formatDistance(distance?: number) {
  if (distance == null) {
    return 'Distance unavailable';
  }

  return distance < 1000
    ? `${Math.round(distance)}m`
    : `${(distance / 1000).toFixed(1)}km`;
}

/** Haversine distance in meters between two lat/lng pairs */
function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Convert mock stations into EVStation[] positioned around the user.
 * Each mock's latOffset/lngOffset is added to the user's coordinates.
 */
function generateFallbackStations(userLat: number, userLng: number): EVStation[] {
  return mockStations.map((mock) => {
    const stLat = userLat + mock.latOffset;
    const stLng = userLng + mock.lngOffset;
    const dist = haversineMeters(userLat, userLng, stLat, stLng);

    return {
      id: mock.id,
      name: mock.name,
      location: { lat: stLat, lng: stLng },
      rating: mock.rating,
      total_reviews: mock.totalReviews,
      address: mock.address,
      price_per_kwh: mock.pricePerKwh,
      available: mock.available,
      connectors: mock.connectors.map((c, i) => ({
        id: `${mock.id}-c${i}`,
        station_id: mock.id,
        connector_type: c.type,
        power_output: c.power,
        available: c.available,
        created_at: new Date().toISOString(),
      })),
      distance: dist,
      isOpen: mock.openNow,
    };
  });
}

function normalizeStation(station: Station, index: number): EVStation | null {
  const lat = Number.parseFloat(station.latitude);
  const lng = Number.parseFloat(station.longitude);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return null;
  }

  const available = isStationAvailable(`${station.placeName}-${station.placeAddress}-${index}`);

  return {
    id: `${station.placeName}-${index}`,
    name: station.placeName,
    location: { lat, lng },
    rating: 4.2,
    total_reviews: 0,
    address: station.placeAddress || 'Address unavailable',
    price_per_kwh: 15,
    available,
    connectors: [
      {
        id: `${station.placeName}-${index}-connector`,
        station_id: `${station.placeName}-${index}`,
        connector_type: 'CCS2',
        power_output: 50,
        available,
        created_at: new Date().toISOString(),
      },
    ],
    distance: station.distance,
    isOpen: true,
  };
}

const MapComponent = ({
  onStationsUpdate,
  onSearchingChange,
  onHighlightedStationChange,
  onBookStation,
}: MapComponentProps) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapplsMap | null>(null);
  const markersRef = useRef<MapplsMarker[]>([]);
  const locationMarkerRef = useRef<MapplsMarker | null>(null);
  const pinDetailsRef = useRef<MapplsPluginHandle | null>(null);
  const stationsRef = useRef<EVStation[]>([]);
  const latestCoordsRef = useRef<Location | null>(null);
  const [stations, setStations] = useState<EVStation[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [searchRadius, setSearchRadius] = useState(DEFAULT_RADIUS);
  const [panelQuery, setPanelQuery] = useState('');
  const mapId = useId().replace(/:/g, '-');
  const sdkStatus = useMapplsLoader();

  const {
    triggerSearch,
    resolvedCoords,
    resolvedName,
    resolvedPin,
    resolvedRequestId,
    isSearching,
    searchError,
    requestCurrentLocation,
    locationRequestId,
    locationStatus,
    setLocationStatus,
  } = useSearch();

  const clearMarkers = useCallback(() => {
    markersRef.current.forEach((marker) => {
      try {
        marker.remove();
      } catch {
        // ignore map cleanup failures
      }
    });
    markersRef.current = [];
  }, []);

  const renderStations = useCallback((results: EVStation[]) => {
    if (!mapRef.current || !window.mappls) {
      return;
    }

    clearMarkers();

    results.forEach((station) => {
      const distanceText = formatDistance(station.distance);

      const marker = new window.mappls.Marker({
        map: mapRef.current,
        position: station.location,
        title: station.name,
        popupHtml: `
          <div style="padding:12px;min-width:200px;font-family:sans-serif;background:#1a1a1a;color:#fff;border-radius:8px">
            <strong style="font-size:13px;color:#00c9a7">${station.name}</strong>
            <p style="font-size:11px;color:#888;margin:6px 0 2px">${station.address}</p>
            <p style="font-size:11px;margin:0 0 8px">📍 ${distanceText} away</p>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="background:${station.available ? '#00c9a7' : '#ff4d4d'};color:${station.available ? '#000' : '#fff'};padding:3px 10px;border-radius:12px;font-size:11px;font-weight:bold">
                ${station.available ? 'Available' : 'Busy'}
              </span>
              <button
                onclick="window.__eveeBook && window.__eveeBook('${station.name.replace(/'/g, "\\'")}')"
                style="background:#00c9a7;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;font-weight:bold;font-size:12px"
              >
                Book Now
              </button>
            </div>
          </div>
        `,
      });

      marker.on('click', () => {
        onHighlightedStationChange?.(station.id);
      });

      markersRef.current.push(marker);
    });
  }, [clearMarkers, onHighlightedStationChange]);

  const loadEVChargers = useCallback(async (lat: number, lng: number) => {
    setIsFetching(true);
    onSearchingChange?.(true);
    setStations([]);
    clearMarkers();

    const results = await fetchNearbyEVChargers(lat, lng, searchRadius);
    let normalized = results
      .map((station, index) => normalizeStation(station, index))
      .filter((station): station is EVStation => station !== null);

    // --- Fallback: use dummy stations when the API returns nothing ---
    if (normalized.length === 0) {
      console.log('📍 API returned 0 stations — using dummy fallback data');
      normalized = generateFallbackStations(lat, lng);
      toast.success(`Showing ${normalized.length} demo charging stations nearby`);
    }

    setStations(normalized);
    stationsRef.current = normalized;
    onStationsUpdate?.(normalized);
    renderStations(normalized);

    setIsFetching(false);
    onSearchingChange?.(false);
  }, [clearMarkers, onSearchingChange, onStationsUpdate, renderStations, searchRadius]);

  useEffect(() => {
    if (sdkStatus !== 'ready' || mapRef.current || !mapContainerRef.current || !window.mappls) {
      return;
    }

    mapRef.current = new window.mappls.Map(mapId, {
      center: DEFAULT_CENTER,
      zoom: 12,
      zoomControl: true,
      location: true,
      search: false,
    });

    return () => {
      clearMarkers();
      locationMarkerRef.current?.remove();
      pinDetailsRef.current?.remove?.();
      mapRef.current?.remove?.();
      mapRef.current = null;
    };
  }, [clearMarkers, mapId, sdkStatus]);

  useEffect(() => {
    if ((!resolvedCoords && !resolvedPin) || !mapRef.current || sdkStatus !== 'ready') {
      console.log('[Map resolvedCoords effect] skipped', {
        hasResolvedCoords: Boolean(resolvedCoords),
        hasResolvedPin: Boolean(resolvedPin),
        hasMap: Boolean(mapRef.current),
        sdkStatus,
      });
      return;
    }

    console.log('[Map resolvedCoords effect] running', {
      resolvedCoords,
      resolvedName,
      resolvedPin,
      sdkStatus,
    });
    pinDetailsRef.current?.remove?.();
    locationMarkerRef.current?.remove();

    if (resolvedCoords) {
      latestCoordsRef.current = resolvedCoords;
      console.log('🗺️ Panning to:', resolvedCoords, resolvedName);

      mapRef.current.setCenter(resolvedCoords);
      mapRef.current.setZoom(13);

      if (window.mappls) {
        locationMarkerRef.current = new window.mappls.Marker({
          map: mapRef.current,
          position: resolvedCoords,
          title: resolvedName || 'Selected Location',
        });
      }

      void loadEVChargers(resolvedCoords.lat, resolvedCoords.lng);
      return;
    }

    if (!resolvedPin) {
      return;
    }

    if (!window.Mappls?.getPinDetails) {
      console.warn('[Map resolvedCoords effect] Mappls getPinDetails plugin unavailable');
      toast.error('Could not resolve that location on the map.');
      return;
    }

    console.log('📍 Resolving eLoc on map:', resolvedPin);
    pinDetailsRef.current = window.Mappls.getPinDetails(
      {
        map: mapRef.current,
        pin: resolvedPin,
        fitbounds: true,
        markerPopup: false,
        infoDiv: false,
      },
      (details) => {
        console.log('📌 Pin details callback:', details);

        const lat = parseMapCoordinate(details?.latitude ?? details?.lat);
        const lng = parseMapCoordinate(details?.longitude ?? details?.lng);

        if (lat == null || lng == null) {
          console.warn('[Map resolvedCoords effect] pin details missing coordinates', details);
          toast.error('Location found, but Mappls did not return coordinates for it.');
          return;
        }

        const coords = { lat, lng };
        latestCoordsRef.current = coords;
        mapRef.current?.setCenter(coords);
        mapRef.current?.setZoom(13);
        void loadEVChargers(lat, lng);
      }
    );
  }, [loadEVChargers, resolvedCoords, resolvedName, resolvedPin, resolvedRequestId, sdkStatus]);

  useEffect(() => {
    if (!locationRequestId) {
      return;
    }

    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setLocationStatus('loading');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        latestCoordsRef.current = coords;
        setLocationStatus('active');
        pinDetailsRef.current?.remove?.();

        if (mapRef.current) {
          mapRef.current.setCenter(coords);
          mapRef.current.setZoom(13);
          if (window.mappls) {
            locationMarkerRef.current?.remove();
            locationMarkerRef.current = new window.mappls.Marker({
              map: mapRef.current,
              position: coords,
              title: 'Current Location',
            });
          }
        }

        void loadEVChargers(coords.lat, coords.lng);
      },
      () => {
        setLocationStatus('idle');
        toast.error('Could not access your location.');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [loadEVChargers, locationRequestId, setLocationStatus]);

  // --- Auto-detect location on page load ---
  const autoLocatedRef = useRef(false);
  useEffect(() => {
    if (sdkStatus !== 'ready' || !mapRef.current || autoLocatedRef.current) {
      return;
    }
    if (!navigator.geolocation) {
      return;
    }

    autoLocatedRef.current = true;
    console.log('🌐 Auto-detecting user location on page load...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        latestCoordsRef.current = coords;
        setLocationStatus('active');

        if (mapRef.current) {
          mapRef.current.setCenter(coords);
          mapRef.current.setZoom(13);
          if (window.mappls) {
            locationMarkerRef.current?.remove();
            locationMarkerRef.current = new window.mappls.Marker({
              map: mapRef.current,
              position: coords,
              title: 'Your Location',
            });
          }
        }

        void loadEVChargers(coords.lat, coords.lng);
      },
      () => {
        console.log('Auto-location denied or failed, using default center');
        // Still load chargers around default center so panel has data
        void loadEVChargers(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [sdkStatus, loadEVChargers, setLocationStatus]);

  useEffect(() => {
    window.__eveeBook = (name: string) => {
      console.log('📅 Booking:', name);
      const station = stationsRef.current.find((item) => item.name === name);
      if (station) {
        onBookStation?.(station);
      }
    };

    return () => {
      delete window.__eveeBook;
    };
  }, [onBookStation]);

  const handleInlineSearch = (query = panelQuery) => {
    if (!query.trim()) {
      return;
    }

    void triggerSearch(query);
  };

  const radiusOptions = [
    { value: 10000, label: '10 km' },
    { value: 15000, label: '15 km' },
    { value: 25000, label: '25 km' },
    { value: 50000, label: '50 km' },
  ];

  return (
    <div className="relative h-full w-full">
      <div className="absolute right-4 top-4 z-10 flex w-full max-w-sm flex-col gap-3">
        <div className="rounded-lg bg-white/90 p-2 shadow-md backdrop-blur-sm">
          <MapplsAutocompleteInput
            value={panelQuery}
            onValueChange={setPanelQuery}
            onManualSearch={(query) => {
              setPanelQuery(query);
              handleInlineSearch(query);
            }}
            disabled={isSearching}
            error={searchError}
            placeholder="Search any place..."
            inputClassName="w-full rounded-xl border border-white/10 bg-slate-950/85 px-3 py-3 pr-24 text-sm text-white placeholder:text-white/45"
            wrapperClassName="relative"
            iconClassName="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
            searchButtonClassName="absolute right-10 top-1/2 -translate-y-1/2 rounded-full bg-ev-blue/85 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ev-blue"
            clearButtonClassName="absolute inset-y-0 right-3 flex items-center"
            errorClassName="mt-2 text-xs text-red-400"
          />
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/80 p-3 shadow-lg backdrop-blur-xl">
          <label className="block text-sm font-medium text-white/80">
            Search Radius ({searchRadius / 1000}km)
          </label>
          <select
            value={searchRadius}
            onChange={(event) => {
              const nextRadius = Number(event.target.value);
              setSearchRadius(nextRadius);
              if (latestCoordsRef.current) {
                void loadEVChargers(latestCoordsRef.current.lat, latestCoordsRef.current.lng);
              }
            }}
            className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white"
          >
            {radiusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={requestCurrentLocation}
          disabled={locationStatus === 'loading'}
          className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm font-medium text-white shadow-lg backdrop-blur-xl transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {locationStatus === 'loading' ? 'Detecting...' : 'Find My Location'}
        </button>
      </div>

      {(isFetching || isSearching) && sdkStatus === 'ready' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        </div>
      )}

      {sdkStatus === 'error' && (
        <div className="flex h-full min-h-[600px] items-center justify-center text-[#00c9a7]">
          <p>Map failed to load. Check API key and SDK setup.</p>
        </div>
      )}

      {sdkStatus === 'loading' && (
        <div className="flex h-full min-h-[600px] items-center justify-center text-slate-400">
          <p>Booting SDK...</p>
        </div>
      )}

      <div
        id={mapId}
        ref={mapContainerRef}
        style={{ width: '100%', height: '100%', minHeight: '600px', display: sdkStatus === 'ready' ? 'block' : 'none' }}
      />
    </div>
  );
};

export default MapComponent;
