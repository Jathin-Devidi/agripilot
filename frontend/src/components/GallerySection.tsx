import React from 'react';

const SHOWCASES = [
  {
    title: "Multispectral UAV Crop Scanning",
    subtitle: "Real-Time NDVI & Frustum Projection",
    tag: "Multi-Rotor Survey",
    image: "https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=800&q=80",
    desc: "Autonomous multi-rotor UAVs cast volumetric multispectral sensor cones across crop swaths, detecting chlorophyll stress heatmaps in real time."
  },
  {
    title: "Aerial Parcel Grid Segmentation",
    subtitle: "Acreage Polygon & Boundary Mesh",
    tag: "High-Altitude Orthomosaic",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
    desc: "Top-down orthomosaics map divided rectangular parcels and access buffers, automatically calculating exact acreage and boundary points."
  },
  {
    title: "Precision Variable-Rate Spraying",
    subtitle: "Targeted Crop Protection & Boom Application",
    tag: "Field Operation",
    image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80",
    desc: "Prescription maps dictate variable-rate spray volumes, protecting healthy zones while concentrating nutrients and pest interventions where needed."
  },
  {
    title: "5-Agent Coordinated Mission Control",
    subtitle: "MAVLink Telemetry & Deterministic Safety",
    tag: "DGCA Compliant",
    image: "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80",
    desc: "Coordinated LLM agronomists, weather guards, and flight planners generate validated QGroundControl waypoint missions with automated return-to-launch."
  }
];

const GallerySection: React.FC = () => {
  return (
    <section id="gallery" className="py-24 relative z-10 bg-[#edf7ef] border-y border-[#16a34a]/15">
      <div className="wrap">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#dcfce7] border border-[#16a34a]/35 text-[#15803d] mb-3 text-xs uppercase tracking-wider font-semibold">
            Aerial Imaging &amp; Diagnostics
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0c2918] mb-4">
            High-Resolution Drone Vision
          </h2>
          <p className="text-sm sm:text-base text-[#3d664c]">
            Explore how autonomous aerial intelligence monitors vast agricultural acreage with millimeter-level precision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SHOWCASES.map((item, i) => (
            <div
              key={i}
              className="rounded-3xl bg-white border border-[#16a34a]/20 shadow-lg shadow-emerald-900/10 overflow-hidden group hover:border-[#16a34a]/50 hover:shadow-xl transition-all duration-300"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-transparent to-transparent" />
                
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-mono font-semibold text-[#15803d] bg-white border border-[#16a34a]/35 shadow-sm">
                  {item.tag}
                </span>
              </div>

              <div className="p-6 bg-white">
                <div className="text-xs text-[#16a34a] font-semibold tracking-wider uppercase mb-1">
                  {item.subtitle}
                </div>
                <h3 className="text-xl font-bold text-[#0c2918] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#3d664c] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GallerySection;
