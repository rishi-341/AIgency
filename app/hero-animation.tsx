"use client";

import { useEffect, useState } from "react";

const profiles = [
  { name: "Maya Chen", role: "Brand strategist", initials: "MC", color: "peach" },
  { name: "Theo Brooks", role: "Research analyst", initials: "TB", color: "blue" },
  { name: "Ari Okafor", role: "Copywriter", initials: "AO", color: "lilac" },
  { name: "Nina Patel", role: "Product designer", initials: "NP", color: "lime" },
  { name: "Leo Martin", role: "Growth planner", initials: "LM", color: "yellow" },
];

const positions = [
  { left: "30%", top: "13%", depth: 40 },
  { left: "72%", top: "10%", depth: -30 },
  { left: "75%", top: "73%", depth: 30 },
  { left: "22%", top: "67%", depth: -10 },
  { left: "50%", top: "91%", depth: 60 },
];

export default function HeroAnimation() {
  const [active, setActive] = useState(-1);
  const [phase, setPhase] = useState<"idle" | "typing" | "message" | "complete">("idle");
  const [progress, setProgress] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;
    const later = (fn: () => void, delay: number) => {
      const timer = setTimeout(() => { if (!cancelled) fn(); }, delay);
      timers.push(timer);
    };
    const speak = (index: number) => {
      setActive(index);
      setPhase("typing");
      later(() => setPhase("message"), 900);
      later(() => {
        setProgress(index + 1);
        if (index === profiles.length - 1) {
          setPhase("complete");
          later(() => {
            setProgress(0);
            setPhase("idle");
            setActive(-1);
            later(() => speak(0), 300);
          }, 3400);
        } else {
          setPhase("complete");
          later(() => speak(index + 1), 900);
        }
      }, 2100);
    };
    later(() => speak(0), 1200);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="hero-art" aria-label="Five AI specialists take turns working on a shared task" onPointerMove={(event) => { const box = event.currentTarget.getBoundingClientRect(); setTilt({ x: ((event.clientY - box.top) / box.height - .5) * 4, y: ((event.clientX - box.left) / box.width - .5) * -5 }); }} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-3d-plane" style={{ "--tilt-x": `${tilt.x}deg`, "--tilt-y": `${tilt.y}deg` } as React.CSSProperties}>
        <svg className="connection-lines" viewBox="0 0 672 638" aria-hidden="true">
          {positions.map((point, index) => <line key={index} x1="50%" y1="48%" x2={point.left} y2={point.top} className={active === index ? "connection-active" : ""} />)}
        </svg>
        <div className={`task-card ${phase === "complete" && active === 4 ? "task-done" : ""} ${progress > 0 && phase !== "complete" ? "task-pulse" : ""}`}>
          <span className="task-icon">✳</span>
          <span className="task-title">Shaping your launch plan</span>
          <span className="task-progress"><i style={{ width: `${progress * 20}%` }} /></span>
          <span className="task-count">{progress}/5 <i/><i/><i/></span>
        </div>
        {profiles.map((profile, index) => {
          const speaking = active === index;
          const point = positions[index];
          return (
            <div key={profile.name} className={`profile-scene scene-${index + 1} ${speaking ? `is-speaking phase-${phase}` : ""} ${active > index ? "has-spoken" : ""}`} style={{ left: point.left, top: point.top, "--depth": `${point.depth}px`, "--delay": `${index * 1.3}s` } as React.CSSProperties}>
              <article className="profile-card">
                <span className={`photo-ring portrait-${profile.color}`}><span className="profile-photo">{profile.initials}</span><span className="profile-check">✓</span></span>
                <span className="profile-details"><b>{profile.name}</b><small>{profile.role}</small><span className="availability"><i/>Available</span></span>
              </article>
            </div>
          );
        })}
      </div>
      {/* <span className="orbit-label label-top">YOUR PEOPLE, ON CALL <span>✳</span></span> */}
      {/* <span className="orbit-label label-bottom">MADE TO MOVE YOU FORWARD <span>↗</span></span> */}
    </div>
  );
}
