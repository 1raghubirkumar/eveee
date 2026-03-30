declare global {
  interface Window {
    mappls?: MapplsInstance;
    Mappls?: MapplsPluginInstance;
  }
  const mappls: MapplsInstance;
}

interface MapplsInstance {
  Map: new (id: string, options: MapOptions) => MapplsMap;
  Marker: new (options: MarkerOptions) => MapplsMarker;
  InfoWindow: new (options: InfoWindowOptions) => MapplsInfoWindow;
  search?: MapplsSearchFactory;
  nearby?: (options: NearbyOptions) => void;
}

interface MapplsPluginInstance {
  getPinDetails?: (
    options: GetPinDetailsOptions,
    callback: (data: GetPinDetailsResponse) => void
  ) => MapplsPluginHandle;
}

interface MapOptions {
  center: { lat: number; lng: number };
  zoom?: number;
  zoomControl?: boolean;
  location?: boolean;
  search?: boolean;
  fullscreenControl?: boolean;
}

interface MapplsMap {
  setCenter: (center: { lat: number; lng: number }) => void;
  setZoom: (zoom: number) => void;
  addListener: (event: string, callback: () => void) => void;
  remove: () => void;
}

interface MarkerOptions {
  map: MapplsMap;
  position: { lat: number; lng: number };
  title?: string;
  popupHtml?: string;
  icon?: string;
}

interface MapplsMarker {
  remove: () => void;
  on: (event: string, callback: () => void) => void;
}

interface InfoWindowOptions {
  content: string;
}

interface MapplsInfoWindow {
  open: (map: MapplsMap, marker: MapplsMarker) => void;
  close: () => void;
}

interface NearbyOptions {
  keywords: string;
  refLocation: [number, number];
  radius: number;
  region: string;
  map: MapplsMap;
  fitbounds?: boolean;
  callback: (data: NearbyResponse) => void;
}

interface NearbyResponse {
  suggestedLocations?: MapplsPlaceResult[];
}

interface GetPinDetailsOptions {
  pin: string;
  map?: MapplsMap;
  fitbounds?: boolean;
  markerPopup?: boolean;
  infoDiv?: boolean;
  icon?: string;
  divId?: string;
  popupHtml?: string;
}

interface GetPinDetailsResponse {
  latitude?: string | number;
  longitude?: string | number;
  lat?: string | number;
  lng?: string | number;
  placeName?: string;
  address?: string;
  placeAddress?: string;
  formattedAddress?: string;
  eLoc?: string;
  eloc?: string;
}

interface MapplsPluginHandle {
  remove?: () => void;
  setDivContent?: (content: string) => void;
  setPopup?: (options: { content: string }) => void;
}

interface SearchPluginOptions {
  location?: [number, number];
  geolocation?: boolean;
  pod?: string;
  bridge?: boolean;
  tokenizeAddress?: boolean;
  filter?: string;
  hyperLocal?: boolean;
  distance?: boolean;
  width?: number;
  height?: number;
  clearButton?: boolean;
  blank_callback?: () => void;
  searchChars?: number;
  region?: string;
}

interface MapplsSearchPluginHandle {
  remove?: () => void;
}

interface MapplsSearchFactory {
  (
    input: string | HTMLElement,
    options: SearchPluginOptions,
    callback: (data: unknown) => void
  ): MapplsSearchPluginHandle;
  new (
    input: string | HTMLElement,
    options: SearchPluginOptions,
    callback: (data: unknown) => void
  ): MapplsSearchPluginHandle;
}

interface MapplsPlaceResult {
  eLoc?: string;
  poiId?: string;
  placeName?: string;
  placeAddress?: string;
  vicinity?: string;
  latitude: string;
  longitude: string;
  distance?: number;
  rating?: number;
  totalReviews?: number;
  type?: string;
}
