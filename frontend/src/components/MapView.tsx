import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface MapViewProps {
  missionId: string;
  token: string;
}

const MapView: React.FC<MapViewProps> = ({ missionId, token }) => {
  const [waypoints, setWaypoints] = useState<Array<[number, number]>>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWaypoints = async () => {
      try {
        const resp = await fetch(`/api/missions/${missionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) throw new Error('Failed to load mission');
        const data = await resp.json();
        const pts = data.plan?.waypoints?.map((wp: any) => [wp[0], wp[1]]) ?? [];
        setWaypoints(pts);
      } catch (e: any) {
        setError(e.message);
      }
    };
    fetchWaypoints();
  }, [missionId, token]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (waypoints.length === 0) return <p>Loading map...</p>;

  return (
    <MapContainer center={waypoints[0]} zoom={15} style={{ height: '400px', width: '100%' }}>
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={waypoints} color="blue" />
      {waypoints.map((pos, idx) => (
        <Marker key={idx} position={pos} />
      ))}
    </MapContainer>
  );
};

export default MapView;
