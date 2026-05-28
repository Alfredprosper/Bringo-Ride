import React from 'react';
import { Location, Driver, Trip } from '../types';
import { Landmark, Compass, Navigation2, MapPin } from 'lucide-react';

interface CityMapProps {
  drivers: Driver[];
  activeTrip?: Trip | null;
  selectedPickup?: Location | null;
  selectedDestination?: Location | null;
  onSelectLocation?: (loc: Location, type: 'pickup' | 'destination') => void;
  heightClass?: string;
  showHeatmap?: boolean;
}

// Projection bounds for mapping [lat, lng] to [SVG coordinates]
// Center of Freetown: Lat: 8.468, Lng: -13.25
const MAP_BOUNDS = {
  minLat: 8.4300,
  maxLat: 8.5100,
  minLng: -13.3100,
  maxLng: -13.1700,
};

export default function CityMap({
  drivers,
  activeTrip,
  selectedPickup,
  selectedDestination,
  onSelectLocation,
  heightClass = 'h-[380px]',
  showHeatmap = false,
}: CityMapProps) {
  // Convert spherical coords to [0, 100] coordinates for SVG rendering
  const project = (lat: number, lng: number) => {
    const y = 100 - ((lat - MAP_BOUNDS.minLat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * 100;
    const x = ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * 100;
    return { x, y };
  };

  const fTownLandmarks = [
    { name: 'Aberdeen Beach', key: 'aberdeen', lat: 8.4900, lng: -13.2900, desc: 'Hotels & Tourism', address: 'Aberdeen Tourist Road, Freetown' },
    { name: 'Lumley Roundabout', key: 'lumley', lat: 8.4550, lng: -13.2800, desc: 'Commercial Hub', address: 'Lumley Motor Road, Freetown' },
    { name: 'Wilkinson Road', key: 'wilkinson', lat: 8.4720, lng: -13.2700, desc: 'Business Block', address: '142 Wilkinson Rd, Freetown' },
    { name: 'Cotton Tree Downtown', key: 'cottonTree', lat: 8.4840, lng: -13.2350, desc: 'Government District', address: 'State Avenue, Central Freetown' },
    { name: 'Kissy East End', key: 'kissy', lat: 8.4750, lng: -13.1900, desc: 'Port Terminal', address: 'Kissy Ferry Terminal Road, Freetown' },
    { name: 'Hill Station', key: 'hillStation', lat: 8.4500, lng: -13.2300, desc: 'Residences & Lodge', address: 'Presidential Lodge Rd, Freetown' },
    { name: 'Juba Barracks Hill', key: 'juba', lat: 8.4410, lng: -13.2920, desc: 'Western Outpost', address: 'Juba Main Road, Freetown' },
  ];

  // Draw main decorative sea / coastline elements
  // Atlantic Ocean resides in the top-left of projecting coordinates
  const pickupPt = selectedPickup ? project(selectedPickup.lat, selectedPickup.lng) : null;
  const destPt = selectedDestination ? project(selectedDestination.lat, selectedDestination.lng) : null;

  // Track active trip coordinates mapping
  const routePoints = activeTrip && activeTrip.routeCoords && activeTrip.routeCoords.length > 0
    ? activeTrip.routeCoords.map(c => project(c[0], c[1]))
    : [];

  return (
    <div className={`relative bg-slate-950 w-full overflow-hidden ${heightClass} rounded-2xl border border-slate-800 font-sans shadow-inner`}>
      {/* City Map Floating Status Header */}
      <div className="absolute top-3 left-3 right-3 z-10 flex justify-between items-center bg-slate-900/90 backdrop-blur border border-slate-800/80 rounded-lg px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5 font-medium text-slate-300">
          <Compass className="w-3.5 h-3.5 text-orange-500 animate-spin" style={{ animationDuration: '8s' }} />
          <span>Freetown Interactive Fleet</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-400 text-[10px]">
              {drivers.filter(d => d.status === 'online').length} Online
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
            <span className="text-slate-400 text-[10px]">
              {drivers.filter(d => d.status === 'busy').length} Active
            </span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Map */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full opacity-90 select-none">
        <defs>
          <radialGradient id="oceanGrad" cx="0" cy="0" r="1">
            <stop offset="0%" stopColor="#082f49" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <radialGradient id="surgeHeat" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#f97316" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ocean Background Zone */}
        <path d="M 0,0 L 45,0 C 40,20 30,35 25,50 C 20,65 25,80 0,90 Z" fill="url(#oceanGrad)" />

        {/* Sierra Leone Mainland Base (Slate) */}
        <rect width="100" height="100" fill="#0f172a" fillOpacity="0.5" x="0" y="0" />

        {/* Key Highways & Arterial Roads Representation */}
        {/* Bai Bureh Road (East End Highway) */}
        <path d="M 100,52 Q 85,50 75,48 T 60,35 T 50,32 T 40,30" fill="none" stroke="#334155" strokeWidth="0.8" />
        {/* Wilkinson Road & Main Peninsula Highway */}
        <path d="M 40,30 Q 35,45 32,58 T 28,75 T 25,90" fill="none" stroke="#475569" strokeWidth="1.0" />
        {/* Hill Cot Road / Spur Road climb */}
        <path d="M 35,45 Q 40,60 52,65 T 70,75" fill="none" stroke="#334155" strokeWidth="0.6" strokeDasharray="1,1" />
        {/* Pademba Road / State House link */}
        <path d="M 40,30 Q 48,22 55,20 C 60,25 70,30 75,48" fill="none" stroke="#334155" strokeWidth="0.8" />

        {/* Surge Heatmap Simulation Overlay */}
        {showHeatmap && (
          <>
            <circle cx="34" cy="46" r="14" fill="url(#surgeHeat)" />
            <circle cx="48" cy="24" r="10" fill="url(#surgeHeat)" />
          </>
        )}

        {/* Glowing Route Trace Overlay */}
        {routePoints.length > 1 && (
          <>
            {/* Outline Path */}
            <path
              d={`M ${routePoints.map(p => `${p.x},${p.y}`).join(' L ')}`}
              fill="none"
              stroke="#fb923c"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeOpacity="0.8"
              filter="url(#glow)"
            />
            {/* Animated Dashed Overlay */}
            <path
              d={`M ${routePoints.map(p => `${p.x},${p.y}`).join(' L ')}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="0.6"
              strokeLinecap="round"
              strokeDasharray="2,3"
              className="animate-pulse"
            />
          </>
        )}

        {/* Selected Pickup Pin */}
        {pickupPt && (
          <g transform={`translate(${pickupPt.x}, ${pickupPt.y})`}>
            <circle r="4.5" fill="#10b981" fillOpacity="0.25" className="animate-ping" style={{ animationDuration: '3s' }} />
            <circle r="2.5" fill="#10b981" stroke="#ffffff" strokeWidth="0.6" />
          </g>
        )}

        {/* Selected Destination Pin */}
        {destPt && (
          <g transform={`translate(${destPt.x}, ${destPt.y})`}>
            <circle r="4.5" fill="#f43f5e" fillOpacity="0.25" className="animate-ping" style={{ animationDuration: '3s' }} />
            <circle r="2.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="0.6" />
          </g>
        )}

        {/* Dynamic Connected Driver Pins */}
        {drivers.map((drv) => {
          if (drv.status === 'offline') return null;
          const pos = project(drv.currentLat, drv.currentLng);
          const isBusy = drv.status === 'busy';
          const iconColor = isBusy ? '#fb923c' : '#10b981';

          return (
            <g key={drv.id} transform={`translate(${pos.x}, ${pos.y})`} className="transition-all duration-1000 ease-in-out">
              {/* Outer pulsing beacon ring for roaming drivers */}
              {!isBusy && (
                <circle r="3" fill="#10b981" fillOpacity="0.15" className="animate-ping" style={{ animationDuration: '4s' }} />
              )}
              {/* Car Icon representation dots */}
              <circle r="1.8" fill={iconColor} stroke="#0f172a" strokeWidth="0.4" />
              {/* Micro label for identifier */}
              <g transform="translate(0, -3.5)">
                <rect x="-6" y="-3.5" width="12" height="4.5" rx="1" fill="#0f172a" fillOpacity="0.85" stroke="#334155" strokeWidth="0.2" />
                <text textAnchor="middle" y="0" fill="#cbd5e1" fontSize="2" fontWeight="bold">
                  {drv.vehicleType === 'boda' ? '🏍️' : '🚗'} {drv.name.split(' ')[0]}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Interactive Landmark Pins Overlaid via absolute DOM elements to easily bind click listners */}
      <div className="absolute inset-0 pointer-events-none">
        {fTownLandmarks.map((lm) => {
          const pos = project(lm.lat, lm.lng);
          const isPickup = selectedPickup?.name === lm.name;
          const isDest = selectedDestination?.name === lm.name;

          return (
            <div
              key={lm.key}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto z-20 group"
            >
              <button
                onClick={() => {
                  if (onSelectLocation) {
                    // Left click favors pickup, right click or option sets destination
                    // For simplified UI, toggle or prompt
                    if (!selectedPickup) {
                      onSelectLocation(lm, 'pickup');
                    } else if (!selectedDestination && selectedPickup.name !== lm.name) {
                      onSelectLocation(lm, 'destination');
                    } else {
                      onSelectLocation(lm, 'pickup');
                    }
                  }
                }}
                className={`flex items-center justify-center w-5 h-5 rounded-full border shadow transition-all duration-300 pointer-events-auto cursor-pointer
                  ${isPickup
                    ? 'bg-emerald-500 border-white text-white scale-125 z-30'
                    : isDest
                      ? 'bg-rose-500 border-white text-white scale-125 z-30'
                      : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-400 hover:scale-110 hover:text-white'
                  }`}
                title={`Click to choose ${lm.name}`}
              >
                {isPickup ? (
                  <span className="text-[9px] font-bold">P</span>
                ) : isDest ? (
                  <span className="text-[9px] font-bold">D</span>
                ) : (
                  <MapPin className="w-2.5 h-2.5" />
                )}
              </button>

              {/* Hover Tooltip Info card */}
              <div className="hidden group-hover:flex absolute top-6 left-1/2 -translate-x-1/2 flex-col bg-slate-905 border border-slate-700 p-2 rounded shadow-2xl z-40 w-32 backdrop-blur-md pointer-events-none">
                <p className="text-slate-100 font-semibold text-[10px] leading-tight truncate">{lm.name}</p>
                <p className="text-slate-400 text-[8px] leading-tight mt-0.5">{lm.desc}</p>
                <div className="flex gap-1.5 mt-1.5 justify-center">
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onSelectLocation) onSelectLocation(lm, 'pickup');
                    }}
                    className="pointer-events-auto cursor-pointer text-[8px] px-1 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 font-bold"
                  >
                    Set Pin
                  </span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onSelectLocation) onSelectLocation(lm, 'destination');
                    }}
                    className="pointer-events-auto cursor-pointer text-[8px] px-1 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 font-bold"
                  >
                    Set Dest
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dynamic Map Action Overlay for selected route values */}
      {selectedPickup && selectedDestination && (
        <div className="absolute bottom-2 left-2 bg-slate-900/95 backdrop-blur border border-slate-800 px-2 py-1.5 rounded-lg text-[10px] text-slate-300 flex items-center gap-1.5 max-w-[260px] truncate shadow-md animate-fade-in pointer-events-none">
          <Navigation2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 transform rotate-45" />
          <span className="truncate">
            <strong className="text-emerald-400">Route:</strong> {selectedPickup.name} → {selectedDestination.name}
          </span>
        </div>
      )}
    </div>
  );
}
