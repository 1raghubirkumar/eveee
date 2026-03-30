export interface MockStation {
  id: string;
  name: string;
  address: string;
  /** Offset from user's location in degrees (lat) */
  latOffset: number;
  /** Offset from user's location in degrees (lng) */
  lngOffset: number;
  available: boolean;
  rating: number;
  totalReviews: number;
  pricePerKwh: number;
  connectors: {
    type: string;
    power: number;
    available: boolean;
  }[];
  openNow: boolean;
}

/**
 * Dummy EV charging stations.
 * Lat/lng offsets are relative — they get added to the user's
 * current coordinates so the stations always appear "nearby".
 */
export const mockStations: MockStation[] = [
  {
    id: 'mock-001',
    name: 'Tata Power EV Charging - City Center',
    address: 'Main Road, City Center, Near Bus Stand',
    latOffset: 0.005,
    lngOffset: 0.003,
    available: true,
    rating: 4.3,
    totalReviews: 47,
    pricePerKwh: 12,
    connectors: [
      { type: 'CCS2', power: 50, available: true },
      { type: 'Type 2', power: 22, available: true },
    ],
    openNow: true,
  },
  {
    id: 'mock-002',
    name: 'EESL Charging Hub - Highway',
    address: 'Petrol Pump Complex, National Highway',
    latOffset: -0.008,
    lngOffset: 0.006,
    available: true,
    rating: 4.1,
    totalReviews: 32,
    pricePerKwh: 14,
    connectors: [
      { type: 'DC Fast', power: 60, available: true },
      { type: 'CHAdeMO', power: 50, available: false },
    ],
    openNow: true,
  },
  {
    id: 'mock-003',
    name: 'Statiq EV Station - Ring Road',
    address: 'Ring Road, Near Toll Plaza',
    latOffset: 0.012,
    lngOffset: -0.004,
    available: false,
    rating: 3.8,
    totalReviews: 19,
    pricePerKwh: 15,
    connectors: [
      { type: 'CCS2', power: 30, available: false },
      { type: 'AC', power: 7, available: false },
    ],
    openNow: true,
  },
  {
    id: 'mock-004',
    name: 'ChargeZone - Industrial Area',
    address: 'Industrial Estate, Phase-2',
    latOffset: -0.015,
    lngOffset: -0.010,
    available: true,
    rating: 4.5,
    totalReviews: 63,
    pricePerKwh: 11,
    connectors: [
      { type: 'CCS2', power: 120, available: true },
      { type: 'Type 2', power: 22, available: true },
      { type: 'AC', power: 7, available: true },
    ],
    openNow: true,
  },
  {
    id: 'mock-005',
    name: 'Fortum Charge - Bypass Road',
    address: 'HP Petrol Pump, Bypass Road',
    latOffset: 0.020,
    lngOffset: 0.015,
    available: true,
    rating: 4.0,
    totalReviews: 28,
    pricePerKwh: 13,
    connectors: [
      { type: 'DC Fast', power: 50, available: true },
    ],
    openNow: false,
  },
  {
    id: 'mock-006',
    name: 'Kazam EV Point - Market Road',
    address: 'Main Market Road, Near SBI Branch',
    latOffset: -0.003,
    lngOffset: 0.009,
    available: true,
    rating: 3.6,
    totalReviews: 11,
    pricePerKwh: 16,
    connectors: [
      { type: 'Type 2', power: 22, available: true },
    ],
    openNow: true,
  },
  {
    id: 'mock-007',
    name: 'Ather Grid - Junction Point',
    address: 'Main Road Junction, Near Temple',
    latOffset: -0.025,
    lngOffset: -0.018,
    available: false,
    rating: 4.2,
    totalReviews: 37,
    pricePerKwh: 10,
    connectors: [
      { type: 'AC', power: 7, available: false },
      { type: 'Type 2', power: 22, available: false },
    ],
    openNow: false,
  },
  {
    id: 'mock-008',
    name: 'Exicom HyperCharger - Service Plaza',
    address: 'Highway Service Center, National Highway',
    latOffset: 0.030,
    lngOffset: 0.022,
    available: true,
    rating: 4.7,
    totalReviews: 89,
    pricePerKwh: 9,
    connectors: [
      { type: 'CCS2', power: 150, available: true },
      { type: 'CHAdeMO', power: 100, available: true },
      { type: 'Type 2', power: 43, available: true },
    ],
    openNow: true,
  },
];
