export interface SimulatedZone {
  cell_bounds: [number, number, number, number];
  stress_score: number;
  classification: string;
  confidence: number;
  ndvi: number;
  soil_moisture_pct: number;
  canopy_temp_c: number;
  preventive_advice: string;
}

export interface SimulatedMission {
  id: string;
  command: string;
  location_label: string;
  status: string;
  approved: boolean;
  hectares: number;
  zones_count: number;
  created_at: string;
  report_sent?: boolean;
  plan: {
    altitude_m: number;
    speed_ms: number;
    overlap_pct: number;
    waypoints: Array<[number, number, number]>;
    boundary: Array<[number, number]>;
  };
  safety: {
    passed: boolean;
    geofence_locked: boolean;
    waypoints_inside_boundary: number;
    total_waypoints: number;
    reasons: string[];
  };
  zones: SimulatedZone[];
}

const localMissions = new Map<string, SimulatedMission>();

export function pointInPolygon(pt: [number, number], polygon: Array<[number, number]>): boolean {
  if (polygon.length < 3) return false;
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function computePolygonAreaHa(polygon: Array<[number, number]>): number {
  if (polygon.length < 3) return 0;
  const avgLatRad =
    (polygon.reduce((sum, p) => sum + p[0], 0) / polygon.length) * (Math.PI / 180);
  const metersPerLat = 111320;
  const metersPerLng = 111320 * Math.cos(avgLatRad);

  let areaM2 = 0;
  for (let i = 0; i < polygon.length; i++) {
    const [lat1, lng1] = polygon[i];
    const [lat2, lng2] = polygon[(i + 1) % polygon.length];
    const x1 = lng1 * metersPerLng;
    const y1 = lat1 * metersPerLat;
    const x2 = lng2 * metersPerLng;
    const y2 = lat2 * metersPerLat;
    areaM2 += x1 * y2 - x2 * y1;
  }
  return Number((Math.abs(areaM2) / 2 / 10000).toFixed(2));
}

function parseAltitude(cmd: string): number {
  const m = cmd.match(/(\d{2,3})\s*m\b/i);
  if (m) {
    const val = parseInt(m[1], 10);
    if (val >= 15 && val <= 120) return val;
  }
  return 45;
}

function resolveLandCenter(cmd: string): [number, number] {
  const lower = cmd.toLowerCase();
  if (lower.includes('east')) return [16.5085, 80.6545];
  if (lower.includes('south')) return [16.5015, 80.6485];
  if (lower.includes('west')) return [16.5060, 80.6410];
  return [16.5110, 80.6480];
}

export function createLocalMission(
  command: string,
  customBoundary?: Array<[number, number]>,
  locationLabel?: string
): SimulatedMission {
  const id = `survey-${Date.now()}`;
  const alt = parseAltitude(command);

  let boundary: Array<[number, number]>;
  if (customBoundary && customBoundary.length >= 3) {
    boundary = [...customBoundary];
  } else {
    const [cLat, cLng] = resolveLandCenter(command);
    const halfLat = 0.002;
    const halfLng = 0.0025;
    boundary = [
      [cLat - halfLat, cLng - halfLng],
      [cLat + halfLat, cLng - halfLng],
      [cLat + halfLat, cLng + halfLng],
      [cLat - halfLat, cLng + halfLng],
    ];
  }

  const lats = boundary.map((p) => p[0]);
  const lngs = boundary.map((p) => p[1]);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  // Shrink slightly inside boundary so every waypoint stays strictly within the geofence
  const padLat = (maxLat - minLat) * 0.06;
  const padLng = (maxLng - minLng) * 0.06;
  const innerMinLat = minLat + padLat;
  const innerMaxLat = maxLat - padLat;
  const innerMinLng = minLng + padLng;
  const innerMaxLng = maxLng - padLng;

  // Generate boustrophedon (lawn-mower) waypoints strictly INSIDE the user's boundary polygon
  const rows = 5;
  const cols = 5;
  const waypoints: Array<[number, number, number]> = [];
  for (let r = 0; r < rows; r++) {
    const lat = innerMinLat + (r / Math.max(1, rows - 1)) * (innerMaxLat - innerMinLat);
    const rowPts: Array<[number, number, number]> = [];
    for (let c = 0; c < cols; c++) {
      const lng = innerMinLng + (c / Math.max(1, cols - 1)) * (innerMaxLng - innerMinLng);
      if (pointInPolygon([lat, lng], boundary)) {
        rowPts.push([Number(lat.toFixed(6)), Number(lng.toFixed(6)), alt]);
      }
    }
    if (r % 2 === 1) rowPts.reverse();
    waypoints.push(...rowPts);
  }

  // Fallback centroid if polygon is very narrow
  if (waypoints.length === 0) {
    const cLat = lats.reduce((a, b) => a + b, 0) / lats.length;
    const cLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;
    waypoints.push([Number(cLat.toFixed(6)), Number(cLng.toFixed(6)), alt]);
  }

  // Generate crop health & soil moisture grid strictly inside the boundary
  const zones: SimulatedZone[] = [];
  const profiles = [
    {
      label: 'Healthy Canopy',
      stress: 0.14,
      moisture: 46.5,
      temp: 28.2,
      advice: 'Crop vigor and soil moisture are optimal. Maintain current irrigation schedule.',
    },
    {
      label: 'Low Soil Moisture',
      stress: 0.45,
      moisture: 27.4,
      temp: 32.1,
      advice: 'Preventive Action: Root-zone moisture dropped below 30%. Trigger drip irrigation for 45 mins within 12 hours to prevent wilting.',
    },
    {
      label: 'Nitrogen Deficit',
      stress: 0.56,
      moisture: 36.2,
      temp: 30.4,
      advice: 'Preventive Action: Early chlorophyll decline detected. Apply foliar urea (2%) or split nitrogen top-dressing before next watering.',
    },
    {
      label: 'Early Leaf Blight Risk',
      stress: 0.78,
      moisture: 54.8,
      temp: 31.6,
      advice: 'Preventive Action: High humidity + stress signature detected. Inspect lower leaves and apply preventive copper oxychloride / bio-fungicide.',
    },
    {
      label: 'Optimal Vigor',
      stress: 0.11,
      moisture: 44.0,
      temp: 27.8,
      advice: 'Optimal crop canopy density. No preventive intervention required.',
    },
  ];

  let idx = 0;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const zMinLat = minLat + (row / 4) * (maxLat - minLat);
      const zMaxLat = minLat + ((row + 1) / 4) * (maxLat - minLat);
      const zMinLng = minLng + (col / 4) * (maxLng - minLng);
      const zMaxLng = minLng + ((col + 1) / 4) * (maxLng - minLng);
      const center: [number, number] = [(zMinLat + zMaxLat) / 2, (zMinLng + zMaxLng) / 2];

      if (!pointInPolygon(center, boundary) && zones.length > 0) {
        continue;
      }

      const prof = profiles[(idx + command.length) % profiles.length];
      const ndvi = Number((0.91 - prof.stress * 0.56).toFixed(2));
      zones.push({
        cell_bounds: [zMinLat, zMinLng, zMaxLat, zMaxLng],
        stress_score: prof.stress,
        classification: prof.label,
        confidence: 0.92,
        ndvi,
        soil_moisture_pct: prof.moisture,
        canopy_temp_c: prof.temp,
        preventive_advice: prof.advice,
      });
      idx += 1;
    }
  }

  const areaHa = Math.max(0.5, computePolygonAreaHa(boundary));
  const closedBoundary = [...boundary, boundary[0]];

  const mission: SimulatedMission = {
    id,
    command,
    location_label: locationLabel || 'Custom Farm Parcel',
    status: 'planned',
    approved: false,
    hectares: areaHa,
    zones_count: zones.filter((z) => z.stress_score >= 0.33).length,
    created_at: new Date().toISOString(),
    plan: {
      altitude_m: alt,
      speed_ms: 5.5,
      overlap_pct: 70,
      waypoints,
      boundary: closedBoundary,
    },
    safety: {
      passed: true,
      geofence_locked: true,
      waypoints_inside_boundary: waypoints.length,
      total_waypoints: waypoints.length,
      reasons: [],
    },
    zones,
  };

  localMissions.set(id, mission);
  return mission;
}

export function getLocalMission(id: string): SimulatedMission | undefined {
  return localMissions.get(id);
}

export function approveLocalMission(id: string): SimulatedMission | undefined {
  const m = localMissions.get(id);
  if (!m) return undefined;
  m.approved = true;
  m.status = 'approved';
  return m;
}

export function markLocalReportSent(id: string): SimulatedMission | undefined {
  const m = localMissions.get(id);
  if (!m) return undefined;
  m.report_sent = true;
  return m;
}

export function listLocalMissions(): SimulatedMission[] {
  return Array.from(localMissions.values());
}

export function getLocalAdvice(zone: SimulatedZone, lang: string): string {
  const l = lang.toUpperCase();
  if (l === 'TE') {
    if (zone.stress_score >= 0.66) {
      return `హెచ్చరిక (${zone.classification} • NDVI ${zone.ndvi} • నేల తేమ ${zone.soil_moisture_pct}%): వెంటనే పంటను పరిశీలించి నివారణ చర్యగా ఫంగిసైడ్/నీటి పారుదల నియంత్రణ చేయండి.`;
    }
    if (zone.stress_score >= 0.33) {
      return `నివారణ సూచన (${zone.classification} • NDVI ${zone.ndvi} • నేల తేమ ${zone.soil_moisture_pct}%): 24–48 గంటల్లో డ్రిప్ నీటిపారుదల లేదా పోషక పిచికారీ ఇవ్వండి.`;
    }
    return `ఆరోగ్యకరమైన పంట (${zone.classification} • NDVI ${zone.ndvi} • నేల తేమ ${zone.soil_moisture_pct}%): పంట ఆరోగ్యం బాగుంది.`;
  }
  if (l === 'HI') {
    if (zone.stress_score >= 0.66) {
      return `चेतावनी (${zone.classification} • NDVI ${zone.ndvi} • मिट्टी की नमी ${zone.soil_moisture_pct}%): रोग या तनाव से बचाव के लिए तुरंत निरीक्षण करें और लक्षित उपचार करें।`;
    }
    if (zone.stress_score >= 0.33) {
      return `निवारक सलाह (${zone.classification} • NDVI ${zone.ndvi} • मिट्टी की नमी ${zone.soil_moisture_pct}%): 24–48 घंटों में संतुलित सिंचाई व पोषक स्प्रे करें।`;
    }
    return `स्वस्थ फसल (${zone.classification} • NDVI ${zone.ndvi} • मिट्टी की नमी ${zone.soil_moisture_pct}%): फसल स्वस्थ है।`;
  }
  return `${zone.preventive_advice} (NDVI: ${zone.ndvi}, Soil Moisture: ${zone.soil_moisture_pct}%, Canopy Temp: ${zone.canopy_temp_c}°C)`;
}
