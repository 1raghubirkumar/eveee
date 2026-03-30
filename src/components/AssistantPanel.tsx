import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Zap, MapPin, Clock, Star, ChevronDown, ChevronUp, AlertTriangle, BatteryLow } from 'lucide-react';
import { runChargingAssistant, type UserContext, type StationInput, type AssistantResponse } from '@/services/chargingAssistant';

interface EVStation {
  id: string;
  name: string;
  location: { lat: number; lng: number };
  rating: number;
  address: string;
  price_per_kwh: number;
  available: boolean;
  distance?: number;
  isOpen?: boolean;
  connectors: { connector_type: string; power_output: number; available: boolean }[];
}

interface AssistantPanelProps {
  stations: EVStation[];
  userLat: number;
  userLng: number;
  isListVisible: boolean;
}

/**
 * Converts EVStation[] from the app's format into StationInput[] for the AI engine.
 */
function toStationInputs(stations: EVStation[]): StationInput[] {
  return stations.map((s) => {
    const distKm = (s.distance ?? 0) / 1000;
    const hasFast = s.connectors.some((c) => c.power_output >= 50);
    return {
      name: s.name,
      latitude: s.location.lat,
      longitude: s.location.lng,
      distanceKm: parseFloat(distKm.toFixed(1)),
      pricePerKwh: s.price_per_kwh,
      availability: s.available ? 'available' as const : 'busy' as const,
      chargerType: hasFast ? 'fast' as const : 'slow' as const,
      rating: s.rating,
      estimatedWaitMin: s.available ? 0 : Math.floor(Math.random() * 20 + 5),
    };
  });
}

const AssistantPanel: React.FC<AssistantPanelProps> = ({
  stations,
  userLat,
  userLng,
  isListVisible,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [battery, setBattery] = useState(45);

  // Build user context
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  const ctx: UserContext = useMemo(() => ({
    latitude: userLat,
    longitude: userLng,
    battery,
    range: Math.round((battery / 100) * 300), // assume 300 km full range
    preferredType: battery < 30 ? 'fast' : 'any',
    radiusKm: 15,
    time: timeStr,
    isListVisible,
  }), [userLat, userLng, battery, timeStr, isListVisible]);

  // Run AI engine
  const result: AssistantResponse | null = useMemo(() => {
    if (stations.length === 0) return null;
    const inputs = toStationInputs(stations);
    return runChargingAssistant(ctx, inputs);
  }, [stations, ctx]);

  if (!result) return null;

  const { best_option, alternatives, advice } = result;

  return (
    <motion.div
      className="fixed bottom-4 left-4 z-50 w-[360px] max-w-[calc(100vw-2rem)]"
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 20, stiffness: 200, delay: 1 }}
    >
      <div className="glass-card rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        {/* Header */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-ev-blue/20 to-ev-green/20 hover:from-ev-blue/30 hover:to-ev-green/30 transition-colors"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ev-blue to-ev-green flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-white text-sm font-semibold">Smart Assistant</p>
              <p className="text-white/40 text-[10px]">AI-powered recommendation</p>
            </div>
          </div>
          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-white/50" />
          ) : (
            <ChevronUp className="w-4 h-4 text-white/50" />
          )}
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              {/* Battery Slider */}
              <div className="px-4 pt-3 pb-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white/50 text-xs flex items-center gap-1">
                    <BatteryLow className="w-3 h-3" /> Battery Level
                  </span>
                  <span className={`text-xs font-bold ${battery < 20 ? 'text-red-400' : battery < 50 ? 'text-amber-400' : 'text-green-400'}`}>
                    {battery}%
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={battery}
                  onChange={(e) => setBattery(parseInt(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, ${battery < 20 ? '#f87171' : battery < 50 ? '#fbbf24' : '#4ade80'} 0%, ${battery < 20 ? '#f87171' : battery < 50 ? '#fbbf24' : '#4ade80'} ${battery}%, rgba(255,255,255,0.1) ${battery}%, rgba(255,255,255,0.1) 100%)`,
                  }}
                />
              </div>

              {/* Best Station */}
              <div className="px-4 py-3 border-t border-white/5">
                <p className="text-[10px] uppercase tracking-wider text-ev-green font-bold mb-2">🏆 Best Option</p>
                <div className="glass-card rounded-xl p-3 border border-ev-blue/20">
                  <p className="text-white font-semibold text-sm mb-1">{best_option.name}</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-white/60">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {best_option.distance_km} km</span>
                    <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> {best_option.charger_type}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {best_option.price_per_kwh}</span>
                    <span className={`flex items-center gap-1 ${best_option.availability === 'available' ? 'text-green-400' : 'text-amber-400'}`}>
                      ● {best_option.availability}
                    </span>
                  </div>
                  <p className="text-white/40 text-[10px] mt-1.5">{best_option.reason}</p>
                </div>
              </div>

              {/* Alternatives */}
              {alternatives.length > 0 && (
                <div className="px-4 pb-3">
                  <p className="text-[10px] uppercase tracking-wider text-white/30 font-bold mb-1.5">Alternatives</p>
                  {alternatives.map((alt, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 py-1.5 border-b border-white/5 last:border-0"
                    >
                      <Star className="w-3 h-3 text-white/20 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-white/70 text-xs font-medium">{alt.name}</p>
                        <p className="text-white/30 text-[10px]">{alt.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Advice */}
              <div className="px-4 py-2.5 bg-white/[0.03] border-t border-white/5">
                <div className="flex items-start gap-2">
                  {advice.includes('⚠️') || advice.includes('URGENT') ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <Bot className="w-3.5 h-3.5 text-ev-blue flex-shrink-0 mt-0.5" />
                  )}
                  <p className="text-white/50 text-[11px] leading-relaxed">{advice}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AssistantPanel;
