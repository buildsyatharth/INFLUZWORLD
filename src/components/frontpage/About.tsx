import { getFounders } from "@/lib/data";

export default function About() {
  const founders = getFounders();

  return (
    <section id="about" className="fw-about">
      <div className="fw-about-section-head">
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
            <p className="fw-founder-bio">{founder.bio}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
