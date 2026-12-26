"use client";

import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { gsap, useGSAP } from "@/lib/gsap";
import { getFounders } from "@/lib/data";

export default function About() {
  const founders = getFounders();
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;

      gsap.from(".gsap-about-heading", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-about-heading",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".fw-founder-card", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        stagger: 0.1,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".fw-founders-grid",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  return (
    <section ref={sectionRef} id="about" className="fw-about">
      <div className="fw-about-section-head gsap-about-heading">
        <span className="fw-eyebrow">About Influzworld</span>
        <h2 className="fw-section-title">Founded by builders, for builders</h2>
      </div>

      <div className="fw-founders-grid">
        {founders.map((founder) => (
          <article key={founder.id} className="fw-founder-card">
            <div
              className="fw-founder-avatar"
              aria-hidden="true"
              style={{ background: founder.avatarGradient || "var(--saffron)" }}
            >
              {founder.initials}
            </div>
            <h3 className="fw-founder-name">{founder.name}</h3>
            <p className="fw-founder-role">{founder.role}</p>
            {founder.title && (
              <p className="fw-founder-title">{founder.title}</p>
            )}
            <p className="fw-founder-bio">{founder.bio}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
