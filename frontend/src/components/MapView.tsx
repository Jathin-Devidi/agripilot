import React, { useEffect, useState } from 'react';
import API_BASE from '../api';

// Fix Leaflet default icon broken by Webpack/Vite asset hashing
// Must be done before MapContainer renders
let leafletFixed = false;
async function fixLeafletIcons() {
  if (leafletFixed) return;
  leafletFixed = true;
  const L = (await import('leaflet')).default;
  // @ts-ignore
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
}

interface MapViewProps {
  missionId: string;
  token: string;
}

const MapView: React.FC<MapViewProps> = ({ missionId, token }) => {
  const [waypoints, setWaypoints] = useState<Array<[number, number]>>([]);
  const [error, setError] = useState<string | null>(null);
  const [MapComponents, setMapComponents] = useState<any>(null);

  // Dynamically import react-leaflet to avoid SSR issues
  useEffect(() => {
    fixLeafletIcons();
    import('react-leaflet').then((m) => {
      setMapComponents({
        MapContainer: m.MapContainer,
        TileLayer:    m.TileLayer,
        Polyline:     m.Polyline,
        Marker:       m.Marker,
      });
    });
  }, []);

  useEffect(() => {
    const fetchWaypoints = async () => {
      try {
        const resp = await fetch(`${API_BASE}/missions/${missionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) throw new Error('Failed to load mission');
        const data = await resp.json();
        const pts: Array<[number, number]> =
          data.plan?.waypoints?.map((wp: number[]) => [wp[0], wp[1]] as [number, number]) ?? [];
        setWaypoints(pts);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Error loading map');
      }
    };
    fetchWaypoints();
  }, [missionId, token]);

  if (error) return (
    <p style={{ color: '#ff6b6b', marginTop: 12 }}>⚠ {error}</p>
  );
  if (waypoints.length === 0 || !MapComponents) return (
    <div className="card-ui" style={{ padding: 20, color: 'var(--muted)', textAlign: 'center' }}>
      Loading map…
    </div>
  );

  const { MapContainer, TileLayer, Polyline, Marker } = MapComponents;

  return (
    <div className="card-ui" style={{ padding: 0, overflow: 'hidden', marginBottom: 20 }}>
      <MapContainer
        center={waypoints[0]}
        zoom={15}
        style={{ height: '400px', width: '100%' }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline positions={waypoints} color="#c6f432" weight={2} />
        {waypoints.map((pos, idx) => (
          <Marker key={idx} position={pos} />
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
