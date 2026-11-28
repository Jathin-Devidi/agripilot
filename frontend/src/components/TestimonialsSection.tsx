import React from 'react';

const REVIEWS = [
  {
    name: "Tarun Doshi",
    role: "Vineyard Owner",
    location: "Nashik, Maharashtra",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    text: "AgriPilot autonomous surveys helped me spot grapevine downy mildew 2 weeks before visible leaf browning. The boustrophedon flight plan saved over 30 hours of field scouting across our 45-acre vineyard."
  },
  {
    name: "Ajay Patil",
    role: "Agri-Tech Cooperative Lead",
    location: "Pune, Maharashtra",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    text: "The deterministic safety agent gave our farming community the confidence to deploy UAVs. Geofencing is rock-solid, and having automated RTL battery checks completely prevents crashes."
  },
  {
    name: "Dr. Harikrishna V.",
    role: "Horticulture Specialist",
    location: "Hyderabad, Telangana",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    text: "Thermal and ExG stress mapping conducted with AgriPilot pinpointed subsurface irrigation pipe leaks across our 60-acre citrus orchard. Water usage dropped by 28% in the first cycle."
  },
  {
    name: "Meera Iyer",
    role: "Agricultural Research Scientist",
    location: "ICAR Mumbai",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    text: "For our crop genetics research, we needed automated drone aerial sampling without manual waypoint plotting. AgriPilot natural language prompt-to-mission graph delivered flawless orthomosaics."
  },
  {
    name: "Vikram Singh",
    role: "Rice & Paddy Farmer",
    location: "Raigad, Maharashtra",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    text: "Having treatment advice generated directly in Marathi and Telugu makes a world of difference for our field workers. They understand the nitrogen fertilizer recommendations instantly without translation."
  },
  {
    name: "Arjun Nair",
    role: "Drone Fleet Operations",
    location: "Ghatkopar East, Mumbai",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    text: "Working with AgriPilot on MAVLink SITL simulation and QGroundControl waypoint export has been effortless. Their technical architecture and deterministic fail-safes are best in class."
  }
];

const TestimonialsSection: React.FC = () => {
  return (
    <section id="testimonials" className="py-24 relative z-10">
      <div className="wrap">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="glass-pill glass-pill-lime mb-3 text-xs uppercase tracking-wider font-semibold">
            Farmer &amp; Scientist Reviews
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0c2918] mb-4">
            Trusted by Agronomists <br />
            <span className="text-[#16a34a]">&amp; Drone Operators</span>
          </h2>
          <p className="text-sm sm:text-base text-[#3d664c]">
            Hear how precision drone intelligence is saving crops, cutting chemical overuse, and protecting yields.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {REVIEWS.map((r, i) => (
            <div key={i} className="glass-panel p-6 flex flex-col justify-between hover:border-[#16a34a]/45">
              <div>
                {/* 5 Green/Gold Stars */}
                <div className="flex items-center gap-1 mb-4 text-[#16a34a]">
                  {[...Array(r.rating)].map((_, s) => (
                    <svg key={s} width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-sm text-[#14532d] leading-relaxed mb-6 italic">
                  "{r.text}"
                </p>
              </div>

              {/* Author Info */}
              <div className="flex items-center gap-3 pt-4 border-t border-[#16a34a]/15">
                <img
                  src={r.avatar}
                  alt={r.name}
                  className="w-11 h-11 rounded-full object-cover border border-[#16a34a]/40"
                  loading="lazy"
                />
                <div>
                  <h4 className="font-bold text-sm text-[#0c2918]">{r.name}</h4>
                  <p className="text-xs text-[#3d664c]">{r.role} · {r.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
