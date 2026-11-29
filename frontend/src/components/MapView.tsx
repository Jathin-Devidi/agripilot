import React, { useEffect, useState, useMemo } from 'react';
import API_BASE from '../api';
import { getLocalMission, SimulatedZone } from '../utils/missionSimulator';

let leafletFixed = false;
async function fixLeafletIcons() {
  if (leafletFixed) return;
  leafletFixed = true;
  try {
    const leafletMod: any = await import('leaflet');
    const L = leafletMod.default || leafletMod;
    if (L && L.Icon && L.Icon.Default && L.Icon.Default.prototype) {
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
    }
  } catch (e) {
    console.warn('Leaflet icon fix skipped:', e);
  }
}

export type GoogleMapLayer = 'satellite' | 'hybrid' | 'terrain' | 'roadmap';

export const GOOGLE_MAP_LAYERS: Record<
  GoogleMapLayer,
  { label: string; url: string; attribution: string }
> = {
  satellite: {
    label: 'Satellite',
    url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
    attribution: 'Map data &copy; Google Satellite',
  },
  hybrid: {
    label: 'Hybrid',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attribution: 'Map data &copy; Google Hybrid',
  },
  terrain: {
    label: 'Terrain',
    url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    attribution: 'Map data &copy; Google Terrain',
  },
  roadmap: {
    label: 'Roadmap',
    url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    attribution: 'Map data &copy; Google Maps',
  },
};

const MissionFitBounds: React.FC<{
  useMap: any;
  points: Array<[number, number]>;
  missionId: string;
}> = ({ useMap, points, missionId }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length >= 2) {
      map.fitBounds(points, { padding: [36, 36], maxZoom: 18 });
    } else if (points.length === 1) {
      map.setView(points[0], 17);
    }
  }, [missionId, points, map]);
  return null;
};

interface MapViewProps {
  missionId: string;
  token: string;
  approved?: boolean;
  onSurveyCompleted?: () => void;
}

const MapView: React.FC<MapViewProps> = ({
  missionId,
  token,
  approved = false,
  onSurveyCompleted,
}) => {
  const [waypoints, setWaypoints] = useState<Array<[number, number]>>([]);
  const [boundary, setBoundary] = useState<Array<[number, number]>>([]);
  const [zones, setZones] = useState<SimulatedZone[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [MapComponents, setMapComponents] = useState<any>(null);
  const [mapLayer, setMapLayer] = useState<GoogleMapLayer>('satellite');

  // Drone sweep animation across all waypoints of the given land
  const [droneWpIdx, setDroneWpIdx] = useState<number>(0);
  const [surveyDone, setSurveyDone] = useState<boolean>(false);

  useEffect(() => {
    fixLeafletIcons();
    import('react-leaflet')
      .then((m: any) => {
        setMapComponents({
          MapContainer: m.MapContainer,
          TileLayer: m.TileLayer,
          Polyline: m.Polyline,
          Polygon: m.Polygon,
          CircleMarker: m.CircleMarker,
          Marker: m.Marker,
          useMap: m.useMap,
        });
      })
      .catch((err) => {
        console.error('Failed to load react-leaflet:', err);
      });
  }, []);

  useEffect(() => {
    setDroneWpIdx(0);
    setSurveyDone(false);

    const fetchWaypoints = async () => {
      const local = getLocalMission(missionId);
      if (local) {
        setWaypoints(local.plan.waypoints.map((wp) => [wp[0], wp[1]]));
        setBoundary(local.plan.boundary);
        setZones(local.zones);
        return;
      }

      try {
        const resp = await fetch(`${API_BASE}/missions/${missionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) throw new Error('Failed to load mission');
        const data = await resp.json();
        const pts: Array<[number, number]> =
          data.plan?.waypoints?.map((wp: number[]) => [wp[0], wp[1]] as [number, number]) ?? [];
        setWaypoints(pts);

        if (pts.length >= 2) {
          const lats = pts.map((p) => p[0]);
          const lngs = pts.map((p) => p[1]);
          const minLat = Math.min(...lats);
          const maxLat = Math.max(...lats);
          const minLng = Math.min(...lngs);
          const maxLng = Math.max(...lngs);
          setBoundary([
            [minLat, minLng],
            [maxLat, minLng],
            [maxLat, maxLng],
            [minLat, maxLng],
            [minLat, minLng],
          ]);
        }
        if (Array.isArray(data.zones)) {
          setZones(data.zones);
        }
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Error loading map');
      }
    };
    fetchWaypoints();
  }, [missionId, token]);

  // Fetch zones once approved if backend mission didn't include them initially
  useEffect(() => {
    if (!approved || zones.length > 0) return;
    const local = getLocalMission(missionId);
    if (local) {
      setZones(local.zones);
      return;
    }
    fetch(`${API_BASE}/missions/${missionId}/zones`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((z) => {
        if (Array.isArray(z) && z.length > 0) setZones(z);
      })
      .catch(() => {});
  }, [approved, missionId, token, zones.length]);

  // Animate drone flying through EVERY waypoint across the given land
  useEffect(() => {
    if (!approved || waypoints.length === 0) return;
    setDroneWpIdx(0);
    setSurveyDone(false);

    const stepMs = Math.max(220, Math.min(450, Math.floor(4500 / waypoints.length)));
    const timer = window.setInterval(() => {
      setDroneWpIdx((prev) => {
        if (prev >= waypoints.length - 1) {
          window.clearInterval(timer);
          setSurveyDone(true);
          onSurveyCompleted?.();
          return waypoints.length - 1;
        }
        return prev + 1;
      });
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [approved, waypoints, onSurveyCompleted]);

  const surveyedPath = useMemo(() => {
    if (waypoints.length === 0) return [];
    return waypoints.slice(0, droneWpIdx + 1);
  }, [waypoints, droneWpIdx]);

  const progressPct =
    waypoints.length > 1 ? Math.round((droneWpIdx / (waypoints.length - 1)) * 100) : 0;

  const revealedZonesCount =
    zones.length > 0
      ? Math.min(zones.length, Math.ceil(((droneWpIdx + 1) / Math.max(1, waypoints.length)) * zones.length))
      : 0;

  if (error) {
    return <p className="text-red-700 text-sm mt-3">⚠ {error}</p>;
  }
  if (waypoints.length === 0 || !MapComponents) {
    return (
      <div className="glass-panel p-6 text-center text-sm text-[#3d664c]">
        Loading Live Google Maps Satellite Survey…
      </div>
    );
  }

  const { MapContainer, TileLayer, Polyline, Polygon, CircleMarker, Marker, useMap } = MapComponents;
  const activeLayer = GOOGLE_MAP_LAYERS[mapLayer];
  const dronePos = waypoints[droneWpIdx] || waypoints[0];

  return (
    <div className="glass-panel p-0 overflow-hidden border-[#16a34a]/30">
      {/* Top Map Toolbar with Google Maps View Switcher + Survey Progress */}
      <div className="px-4 py-3 bg-[#f2fdf5]/95 border-b border-[#16a34a]/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#15803d]">
            <span className={`w-2 h-2 rounded-full ${surveyDone ? 'bg-[#16a34a]' : 'bg-[#16a34a] animate-ping'}`} />
            LIVE GOOGLE MAPS • {activeLayer.label.toUpperCase()}
          </span>
          <span className="text-xs text-[#3d664c] font-mono">
            {approved
              ? surveyDone
                ? `✓ 100% Land Covered (${waypoints.length}/${waypoints.length} waypoints)`
                : `Surveying Land: ${progressPct}% (WP ${droneWpIdx + 1}/${waypoints.length})`
              : `Planned Grid: ${waypoints.length} waypoints`}
          </span>
        </div>

        {/* Google Maps View Mode Switcher */}
        <div className="flex items-center gap-1 bg-white/80 p-1 rounded-xl border border-[#16a34a]/20">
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

      {/* Live Progress Bar */}
      {approved && (
        <div className="w-full h-1.5 bg-[#16a34a]/15">
          <div
            className="h-full bg-gradient-to-r from-[#16a34a] to-[#84cc16] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Live Google Maps Canvas */}
      <div className="relative">
        <MapContainer
          center={waypoints[Math.floor(waypoints.length / 2)] || waypoints[0]}
          zoom={17}
          style={{ height: '440px', width: '100%' }}
        >
          <MissionFitBounds
            useMap={useMap}
            points={boundary.length >= 3 ? boundary : waypoints}
            missionId={missionId}
          />
          <TileLayer
            key={mapLayer}
            attribution={activeLayer.attribution}
            url={activeLayer.url}
            maxZoom={21}
          />

          {/* Land Boundary Polygon */}
          {boundary.length > 0 && Polygon && (
            <Polygon
              positions={boundary}
              pathOptions={{
                color: '#38bdf8',
                weight: 2,
                fillColor: '#16a34a',
                fillOpacity: 0.08,
                dashArray: '6 4',
              }}
            />
          )}

          {/* Scanned Crop Health Overlay Cells on Google Satellite */}
          {approved &&
            Polygon &&
            zones.slice(0, revealedZonesCount).map((z, idx) => {
              const [minLat, minLng, maxLat, maxLng] = z.cell_bounds;
              const color =
                z.stress_score >= 0.66
                  ? '#ef4444'
                  : z.stress_score >= 0.33
                    ? '#f59e0b'
                    : '#22c55e';
              return (
                <Polygon
                  key={`zone-${idx}`}
                  positions={[
                    [minLat, minLng],
                    [maxLat, minLng],
                    [maxLat, maxLng],
                    [minLat, maxLng],
                  ]}
                  pathOptions={{
                    color,
                    weight: 1,
                    fillColor: color,
                    fillOpacity: 0.35,
                  }}
                />
              );
            })}

          {/* Planned Survey Flight Grid */}
          <Polyline
            positions={waypoints}
            pathOptions={{ color: '#e2e8f0', weight: 2, dashArray: '5 5', opacity: 0.85 }}
          />

          {/* Completed Surveyed Swath Path */}
          {approved && surveyedPath.length > 1 && (
            <Polyline
              positions={surveyedPath}
              pathOptions={{ color: '#22c55e', weight: 3.5, opacity: 0.95 }}
            />
          )}

          {/* Waypoint Markers */}
          {waypoints.map((pos, idx) =>
            CircleMarker ? (
              <CircleMarker
                key={idx}
                center={pos}
                radius={idx <= droneWpIdx && approved ? 4 : 3}
                pathOptions={{
                  color: idx <= droneWpIdx && approved ? '#22c55e' : '#ffffff',
                  fillColor: idx <= droneWpIdx && approved ? '#22c55e' : '#38bdf8',
                  fillOpacity: 0.9,
                  weight: 1.5,
                }}
              />
            ) : (
              <Marker key={idx} position={pos} />
            )
          )}

          {/* Active Drone Position Marker */}
          {approved && dronePos && (
            CircleMarker ? (
              <CircleMarker
                center={dronePos}
                radius={9}
                pathOptions={{
                  color: '#ffffff',
                  fillColor: '#c6f432',
                  fillOpacity: 1,
                  weight: 3,
                }}
              />
            ) : (
              <Marker position={dronePos} />
            )
          )}
        </MapContainer>

        {/* Map Legend Overlay */}
        <div className="px-4 py-2.5 bg-white/90 border-t border-[#16a34a]/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#0c2918]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#22c55e]/60 border border-[#22c55e]" /> Healthy Crop
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#f59e0b]/60 border border-[#f59e0b]" /> Moderate Stress
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#ef4444]/60 border border-[#ef4444]" /> High Stress / Disease
            </span>
          </div>
          <span className="font-mono text-[#15803d] font-semibold">
            {surveyDone ? 'Crop Health Scan Complete' : 'Live UAV Tracking'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MapView;
