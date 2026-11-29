import React, { useEffect, useState, useRef } from 'react';
import { GOOGLE_MAP_LAYERS, GoogleMapLayer } from './MapView';
import { computePolygonAreaHa } from '../utils/missionSimulator';

interface BoundaryPickerMapProps {
  boundary: Array<[number, number]>;
  onChangeBoundary: (pts: Array<[number, number]>) => void;
  locationLabel: string;
  onChangeLocationLabel: (label: string) => void;
  highlightPrompt?: boolean;
}

const PRESET_FARMS = [
  { label: 'Godavari Delta North', center: [16.511, 80.648] as [number, number] },
  { label: 'Guntur Chilli Belt', center: [16.3067, 80.4365] as [number, number] },
  { label: 'Nizamabad Paddy Plot', center: [18.6725, 78.0941] as [number, number] },
  { label: 'Nashik Vineyard', center: [19.9975, 73.7898] as [number, number] },
];

interface MapControllerProps {
  useMap: any;
  useMapEvents: any;
  targetCenter: [number, number];
  targetBounds: [[number, number], [number, number]] | null;
  viewTrigger: number;
  onMapClick: (pt: [number, number]) => void;
}

const MapController: React.FC<MapControllerProps> = ({
  useMap,
  useMapEvents,
  targetCenter,
  targetBounds,
  viewTrigger,
  onMapClick,
}) => {
  const map = useMap();
  const lastTriggerRef = useRef<number>(-1);
  const clickHandlerRef = useRef(onMapClick);
  clickHandlerRef.current = onMapClick;

  useEffect(() => {
    if (lastTriggerRef.current === viewTrigger) return;
    lastTriggerRef.current = viewTrigger;
    if (targetBounds) {
      map.fitBounds(targetBounds, { padding: [30, 30], maxZoom: 17 });
    } else {
      map.setView(targetCenter, 16);
    }
  }, [viewTrigger, targetCenter, targetBounds, map]);

  useMapEvents({
    click(e: any) {
      const pt: [number, number] = [
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6)),
      ];
      clickHandlerRef.current(pt);
    },
  });

  return null;
};

const BoundaryPickerMap: React.FC<BoundaryPickerMapProps> = ({
  boundary,
  onChangeBoundary,
  locationLabel,
  onChangeLocationLabel,
  highlightPrompt = false,
}) => {
  const [MapMods, setMapMods] = useState<any>(null);
  const [mapLayer, setMapLayer] = useState<GoogleMapLayer>('satellite');
  const [center, setCenter] = useState<[number, number]>([16.511, 80.648]);
  const [bounds, setBounds] = useState<[[number, number], [number, number]] | null>(null);
  const [viewTrigger, setViewTrigger] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchMsg, setSearchMsg] = useState<string | null>(null);
  const [gpsPos, setGpsPos] = useState<[number, number] | null>(null);
  const gpsRequestedRef = useRef(false);

  useEffect(() => {
    import('react-leaflet')
      .then((m: any) => {
        setMapMods({
          MapContainer: m.MapContainer,
          TileLayer: m.TileLayer,
          Polygon: m.Polygon,
          CircleMarker: m.CircleMarker,
          useMapEvents: m.useMapEvents,
          useMap: m.useMap,
        });
      })
      .catch(() => {});
  }, []);

  const focusLandAt = (
    nextCenter: [number, number],
    label: string,
    nextBounds: [[number, number], [number, number]] | null = null
  ) => {
    setCenter(nextCenter);
    setBounds(nextBounds);
    setViewTrigger((v) => v + 1);
    onChangeLocationLabel(label);
    // Clear previous boundary from another location so user plots on the new land
    onChangeBoundary([]);
  };

  const createDefaultSquareAround = (c: [number, number]) => {
    const [lat, lng] = c;
    const dLat = 0.0018;
    const dLng = 0.0022;
    onChangeBoundary([
      [Number((lat - dLat).toFixed(6)), Number((lng - dLng).toFixed(6))],
      [Number((lat + dLat).toFixed(6)), Number((lng - dLng).toFixed(6))],
      [Number((lat + dLat).toFixed(6)), Number((lng + dLng).toFixed(6))],
      [Number((lat - dLat).toFixed(6)), Number((lng + dLng).toFixed(6))],
    ]);
  };

  const handleSearchLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchMsg(null);

    // 1. Direct "lat, lng" input
    const coordMatch = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (coordMatch) {
      const lat = parseFloat(coordMatch[1]);
      const lng = parseFloat(coordMatch[2]);
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        focusLandAt([lat, lng], `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        return;
      }
    }

    // 2. Geocode via OpenStreetMap Nominatim and frame the exact land boundingbox
    setSearching(true);
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`
      );
      const results = await resp.json();
      if (Array.isArray(results) && results.length > 0) {
        const hit = results[0];
        const lat = parseFloat(hit.lat);
        const lng = parseFloat(hit.lon);
        let hitBounds: [[number, number], [number, number]] | null = null;
        if (Array.isArray(hit.boundingbox) && hit.boundingbox.length === 4) {
          const s = parseFloat(hit.boundingbox[0]);
          const n = parseFloat(hit.boundingbox[1]);
          const w = parseFloat(hit.boundingbox[2]);
          const east = parseFloat(hit.boundingbox[3]);
          if ([s, n, w, east].every((num) => !Number.isNaN(num))) {
            hitBounds = [
              [s, w],
              [n, east],
            ];
          }
        }
        const label = hit.display_name?.split(',').slice(0, 2).join(', ') || q;
        focusLandAt([lat, lng], label, hitBounds);
      } else {
        setSearchMsg('Location not found. Try a village/city name or "lat, lng".');
      }
    } catch {
      setSearchMsg('Location lookup failed. Try entering "lat, lng" coordinates.');
    } finally {
      setSearching(false);
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setSearchMsg('Geolocation is not supported by your browser.');
      return;
    }
    setSearching(true);
    setSearchMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSearching(false);
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setGpsPos([lat, lng]);
        focusLandAt([lat, lng], `GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
      },
      () => {
        setSearching(false);
        setSearchMsg('Unable to access device GPS. Allow location permission or search by name.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Automatically locate user's device GPS on initial mount
  useEffect(() => {
    if (gpsRequestedRef.current || !navigator.geolocation) return;
    gpsRequestedRef.current = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setGpsPos([lat, lng]);
        setCenter([lat, lng]);
        setBounds(null);
        setViewTrigger((v) => v + 1);
        onChangeLocationLabel(`GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
      },
      () => {
        // Keep default coordinates silently if user denies GPS on auto-load
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, [onChangeLocationLabel]);

  const areaHa = computePolygonAreaHa(boundary);
  const areaAcres = Number((areaHa * 2.47105).toFixed(2));

  return (
    <div
      className={`glass-panel p-0 overflow-hidden mb-6 transition-all ${
        highlightPrompt
          ? 'border-amber-500 ring-2 ring-amber-400/70 shadow-lg'
          : 'border-[#16a34a]/30'
      }`}
    >
      {highlightPrompt && boundary.length < 3 && (
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-300 text-amber-900 text-xs font-semibold flex items-center justify-between gap-2">
          <span>
            📍 Plot at least 3 boundary points on the map below (click corners of your land) before creating the survey plan.
          </span>
          <button
            type="button"
            onClick={() => createDefaultSquareAround(center)}
            className="px-2.5 py-1 rounded-lg bg-amber-600 text-white hover:bg-amber-700 text-[11px] font-bold whitespace-nowrap"
          >
            Auto-Draw Box
          </button>
        </div>
      )}

      {/* Header & Location Search Bar */}
      <div className="p-4 sm:p-5 bg-[#f2fdf5]/95 border-b border-[#16a34a]/20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#0c2918] flex items-center gap-2">
              <span>📍</span> Step 1: Locate Your Land &amp; Plot Boundary Points on Google Maps
            </h3>
            <p className="text-xs text-[#3d664c] mt-0.5">
              Search your farm location (or use GPS), then click on the Google Satellite map to plot boundary points. The drone monitors <strong>only inside</strong> your boundary.
            </p>
          </div>

          {/* Google Maps View Mode Switcher */}
          <div className="flex items-center gap-1 bg-white/85 p-1 rounded-xl border border-[#16a34a]/20">
            {(Object.keys(GOOGLE_MAP_LAYERS) as GoogleMapLayer[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMapLayer(key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  mapLayer === key
                    ? 'bg-[#16a34a] text-white shadow-sm'
                    : 'text-[#3d664c] hover:text-[#0c2918] hover:bg-emerald-50'
                }`}
              >
                {GOOGLE_MAP_LAYERS[key].label}
              </button>
            ))}
          </div>
        </div>

        {/* Location Search + GPS + Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleSearchLocation} className="flex-1 min-w-[240px] flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Enter village, town, farm address, or "lat, lng"'
              className="flex-1 bg-white border border-[#16a34a]/25 focus:border-[#16a34a] rounded-xl px-3 py-1.5 text-xs text-[#0c2918] outline-none"
            />
            <button
              type="submit"
              disabled={searching}
              className="btn text-xs py-1.5 px-4 whitespace-nowrap"
            >
              {searching ? 'Locating…' : 'Locate Land'}
            </button>
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={searching}
              className="btn ghost text-xs py-1.5 px-3 whitespace-nowrap"
              title="Center map on your current GPS location"
            >
              📍 My GPS
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5">
            {PRESET_FARMS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => focusLandAt(p.center, p.label)}
                className="glass-pill text-[11px] py-1 px-2.5 hover:border-[#16a34a]/60 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {searchMsg && <p className="text-xs text-amber-700">⚠ {searchMsg}</p>}
      </div>

      {/* Interactive Google Maps Boundary Canvas */}
      {MapMods ? (
        <MapMods.MapContainer
          center={center}
          zoom={16}
          style={{ height: '340px', width: '100%', cursor: 'crosshair' }}
        >
          <MapController
            useMap={MapMods.useMap}
            useMapEvents={MapMods.useMapEvents}
            targetCenter={center}
            targetBounds={bounds}
            viewTrigger={viewTrigger}
            onMapClick={(pt) => onChangeBoundary([...boundary, pt])}
          />
          <MapMods.TileLayer
            key={mapLayer}
            attribution={GOOGLE_MAP_LAYERS[mapLayer].attribution}
            url={GOOGLE_MAP_LAYERS[mapLayer].url}
            maxZoom={21}
          />

          {gpsPos && (
            <MapMods.CircleMarker
              center={gpsPos}
              radius={7}
              pathOptions={{
                color: '#ffffff',
                fillColor: '#2563eb',
                fillOpacity: 1,
                weight: 2.5,
              }}
            />
          )}

          {boundary.length >= 3 && (
            <MapMods.Polygon
              positions={boundary}
              pathOptions={{
                color: '#22c55e',
                weight: 2.5,
                fillColor: '#22c55e',
                fillOpacity: 0.18,
              }}
            />
          )}

          {boundary.map((pt, idx) => (
            <MapMods.CircleMarker
              key={`${idx}-${pt[0]}-${pt[1]}`}
              center={pt}
              radius={6}
              pathOptions={{
                color: '#ffffff',
                fillColor: '#16a34a',
                fillOpacity: 1,
                weight: 2,
              }}
            />
          ))}
        </MapMods.MapContainer>
      ) : (
        <div className="p-10 text-center text-xs text-[#3d664c]">
          Loading Interactive Google Maps Boundary Selector…
        </div>
      )}

      {/* Boundary Controls & Area Status Footer */}
      <div className="px-4 py-3 bg-white/90 border-t border-[#16a34a]/15 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-[#0c2918]">
            Located Land: <span className="text-[#15803d]">{locationLabel}</span>
          </span>
          <span className="text-[#3d664c]">•</span>
          <span className="font-mono text-[#0c2918]">
            Points: <strong>{boundary.length}</strong>
          </span>
          <span className="text-[#3d664c]">•</span>
          <span className="font-mono text-[#15803d] font-bold">
            Area: {areaHa} Ha ({areaAcres} Acres)
          </span>
          {boundary.length >= 3 ? (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 font-bold text-[11px]">
              ✓ Geofence Ready (Drone locked inside)
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 font-bold text-[11px]">
              Click {3 - boundary.length}+ more point(s) on map
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={boundary.length === 0}
            onClick={() => onChangeBoundary(boundary.slice(0, -1))}
            className="btn ghost text-xs py-1 px-3"
          >
            Undo Point
          </button>
          <button
            type="button"
            onClick={() => onChangeBoundary([])}
            className="btn ghost text-xs py-1 px-3"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => createDefaultSquareAround(center)}
            className="btn ghost text-xs py-1 px-3"
          >
            Auto-Draw Box
          </button>
        </div>
      </div>
    </div>
  );
};

export default BoundaryPickerMap;
