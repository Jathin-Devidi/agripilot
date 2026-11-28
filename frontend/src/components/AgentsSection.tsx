import React from 'react';

const AGENTS = [
  {
    num: '01',
    title: 'Planner',
    desc: 'Turns plain language into survey parameters and a coverage path.',
  },
  {
    num: '02',
    title: 'Safety',
    desc: 'Checks geofence, battery, wind and altitude. Rejects unsafe plans.',
  },
  {
    num: '03',
    title: 'Executor',
    desc: 'Flies the mission over MAVLink and streams live telemetry.',
  },
  {
    num: '04',
    title: 'Analyst',
    desc: 'Detects crop stress in images and scores every field zone.',
  },
  {
    num: '05',
    title: 'Advisor',
    desc: 'Explains what to do next, in the farmer’s own language.',
  },
];

const AgentsSection: React.FC = () => {
  return (
    <>
      <div className="band" aria-hidden="true">
        <div>
          <span>Deploy &gt;&gt;&gt;&gt;&gt;&gt;&gt;&nbsp;&nbsp;Survey &gt;&gt;&gt;&gt;&gt;&gt;&gt;&nbsp;&nbsp;Detect &gt;&gt;&gt;&gt;&gt;&gt;&gt;&nbsp;&nbsp;Advise &gt;&gt;&gt;&gt;&gt;&gt;&gt;&nbsp;&nbsp;</span>
          <span>Deploy &gt;&gt;&gt;&gt;&gt;&gt;&gt;&nbsp;&nbsp;Survey &gt;&gt;&gt;&gt;&gt;&gt;&gt;&nbsp;&nbsp;Detect &gt;&gt;&gt;&gt;&gt;&gt;&gt;&nbsp;&nbsp;Advise &gt;&gt;&gt;&gt;&gt;&gt;&gt;&nbsp;&nbsp;</span>
        </div>
      </div>

      <section id="how" className="py-20">
        <div className="wrap">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-3">
            Five agents. One safe mission.
          </h2>
          <p className="text-[#9bb3a2] max-w-xl mb-10">
            Every plan passes deterministic safety rules before a single waypoint reaches the drone.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {AGENTS.map((a) => (
              <div key={a.num} className="card-ui">
                <span className="block font-bold text-xs text-[#c6f432] mb-3">{a.num}</span>
                <h3 className="text-lg font-bold mb-1.5">{a.title}</h3>
                <p className="text-sm text-[#9bb3a2]">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default AgentsSection;
