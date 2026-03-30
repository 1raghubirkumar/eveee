/**
 * Smart EV Charging Assistant — AI Decision Engine
 *
 * Scores, ranks, and recommends the best charging station
 * based on user context (battery, location, preferences).
 */

// ─── Types ───────────────────────────────────────────────

export interface UserContext {
  latitude: number;
  longitude: number;
  battery: number;          // 0–100 %
  range: number;            // remaining km
  preferredType: 'fast' | 'normal' | 'any';
  radiusKm: number;
  time: string;             // HH:MM (24h)
  isListVisible: boolean;
}

export interface StationInput {
  name: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  pricePerKwh: number;
  availability: 'available' | 'busy';
  chargerType: 'fast' | 'slow';
  rating: number;           // 0–5
  estimatedWaitMin: number;
}

export interface AssistantResponse {
  ui_state: {
    showSidebar: boolean;
    buttonText: string;
  };
  best_option: {
    name: string;
    distance_km: string;
    price_per_kwh: string;
    availability: string;
    charger_type: string;
    reason: string;
  };
  alternatives: {
    name: string;
    reason: string;
  }[];
  advice: string;
}

// ─── Helpers ─────────────────────────────────────────────

function isPeakTime(time: string): boolean {
  const hour = parseInt(time.split(':')[0], 10);
  return hour >= 18 && hour <= 22;
}

// ─── Scoring ─────────────────────────────────────────────

interface ScoredStation extends StationInput {
  score: number;
  risky: boolean;
}

function scoreStation(
  station: StationInput,
  ctx: UserContext,
  maxDist: number,
): ScoredStation {
  let score = 0;
  const risky = station.distanceKm > ctx.range;

  // Distance score (closer = higher, 0–30 pts)
  const distRatio = 1 - Math.min(station.distanceKm / Math.max(maxDist, 1), 1);
  score += distRatio * 30;

  // Availability (+25 if available)
  score += station.availability === 'available' ? 25 : 0;

  // Wait time (lower = better, 0–15 pts)
  const waitScore = Math.max(0, 15 - station.estimatedWaitMin);
  score += waitScore;

  // Price (cheaper = better, 0–15 pts)
  const priceScore = Math.max(0, 15 - station.pricePerKwh);
  score += priceScore;

  // Rating (0–10 pts)
  score += (station.rating / 5) * 10;

  // Fast charger bonus if battery < 50 %
  if (ctx.battery < 50 && station.chargerType === 'fast') {
    score += 10;
  }

  // Context-aware priority overrides
  if (ctx.battery <= 20) {
    // Emergency: distance & availability dominate
    score = distRatio * 50
      + (station.availability === 'available' ? 30 : 0)
      + (station.chargerType === 'fast' ? 15 : 0)
      + (station.rating / 5) * 5;
  } else if (ctx.battery <= 50) {
    // Balanced
    score = distRatio * 30
      + (station.availability === 'available' ? 25 : 0)
      + (station.chargerType === 'fast' ? 10 : 0)
      + priceScore
      + (station.rating / 5) * 10;
  }
  // else (>50 %) → default scoring is already cost+rating weighted

  // Preferred type filter bonus
  if (ctx.preferredType !== 'any') {
    const match =
      (ctx.preferredType === 'fast' && station.chargerType === 'fast') ||
      (ctx.preferredType === 'normal' && station.chargerType === 'slow');
    if (match) score += 5;
  }

  // Risky penalty
  if (risky) score -= 20;

  return { ...station, score, risky };
}

// ─── Main Engine ─────────────────────────────────────────

export function runChargingAssistant(
  ctx: UserContext,
  stations: StationInput[],
): AssistantResponse {
  // ── UI state ───────────────────────────────────────────
  const ui_state = {
    showSidebar: ctx.isListVisible,
    buttonText: ctx.isListVisible ? 'Hide List' : 'Show List',
  };

  // ── Step 1: Hard filter ────────────────────────────────
  let filtered = stations.filter(
    (s) => s.distanceKm <= ctx.radiusKm && s.distanceKm <= ctx.range,
  );

  let allRisky = false;
  if (filtered.length === 0) {
    // Include nearest stations but mark risky
    filtered = [...stations].sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 3);
    allRisky = true;
  }

  // ── Step 2–3: Score ────────────────────────────────────
  const maxDist = Math.max(...filtered.map((s) => s.distanceKm), 1);
  const scored: ScoredStation[] = filtered
    .map((s) => scoreStation(s, ctx, maxDist))
    .map((s) => (allRisky ? { ...s, risky: true } : s));

  // ── Step 4: Rank ───────────────────────────────────────
  scored.sort((a, b) => b.score - a.score);

  const best = scored[0];
  const alts = scored.slice(1, 3);

  // ── Smart behaviour warnings ───────────────────────────
  const warnings: string[] = [];

  if (ctx.battery < 10) {
    warnings.push('⚠️ URGENT: Battery critically low! Head to the nearest station immediately.');
  }
  if (scored.every((s) => s.availability === 'busy')) {
    const shortest = scored.reduce((a, b) =>
      a.estimatedWaitMin < b.estimatedWaitMin ? a : b,
    );
    warnings.push(
      `All nearby stations are busy. ${shortest.name} has the shortest wait (${shortest.estimatedWaitMin} min).`,
    );
  }
  if (isPeakTime(ctx.time)) {
    warnings.push('🕐 Peak hours (6–10 PM) — expect higher congestion at popular stations.');
  }
  if (allRisky) {
    warnings.push(
      '⚡ No safe station within range. Consider increasing search radius or slowing to conserve battery.',
    );
  }

  // ── Build reason strings ───────────────────────────────
  function buildReason(s: ScoredStation): string {
    const parts: string[] = [];
    if (s.availability === 'available') parts.push('available now');
    else parts.push(`~${s.estimatedWaitMin} min wait`);
    parts.push(`${s.distanceKm.toFixed(1)} km away`);
    if (s.chargerType === 'fast') parts.push('fast charger');
    parts.push(`₹${s.pricePerKwh}/kWh`);
    parts.push(`${s.rating}★`);
    if (s.risky) parts.push('⚠️ may be out of range');
    return parts.join(' · ');
  }

  // ── Final response ─────────────────────────────────────
  return {
    ui_state,
    best_option: {
      name: best?.name ?? 'No station found',
      distance_km: best ? best.distanceKm.toFixed(1) : '–',
      price_per_kwh: best ? `₹${best.pricePerKwh}` : '–',
      availability: best?.availability ?? 'unknown',
      charger_type: best?.chargerType ?? 'unknown',
      reason: best ? buildReason(best) : 'No stations available.',
    },
    alternatives: alts.map((s) => ({
      name: s.name,
      reason: buildReason(s),
    })),
    advice: warnings.length > 0 ? warnings.join(' ') : 'You\'re good to go — safe stations are within range.',
  };
}
