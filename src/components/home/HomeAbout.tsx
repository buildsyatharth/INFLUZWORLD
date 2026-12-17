'use client';

const FOUNDERS = [
  {
    name: 'Yatharth Dewangan',
    role: 'CEO',
    initials: 'YD',
    gradient: 'linear-gradient(135deg, #2D231B 0%, #B08968 100%)',
  },
  {
    name: 'Aaradhy Shrivastava',
    role: 'CTO',
    initials: 'AS',
    gradient: 'linear-gradient(135deg, #1E252D 0%, #7D5A3C 100%)',
  },
  {
    name: 'Vatsal Shukla',
    role: 'COO',
    initials: 'VS',
    gradient: 'linear-gradient(135deg, #272025 0%, #A37653 100%)',
  },
] as const;

export default function HomeAbout() {
  return (
    <section
      id="about"
      className="home-section relative"
      style={{
        backgroundColor: '#0B0B0B',
        color: '#F7F3EC',
        borderTop: '1px solid rgba(247, 243, 236, 0.10)',
      }}
    >
      <div className="max-w-5xl mx-auto px-6 md:px-12">
        <div className="flex flex-col items-center text-center gap-3 mb-12">
          <span
            className="text-xs uppercase tracking-[0.25em]"
            style={{ fontFamily: 'var(--home-sans)', color: '#B08968' }}
          >
            About
          </span>
          <h2
            className="home-section-headline"
            style={{
              fontFamily: 'var(--home-serif)',
              fontWeight: 400,
              color: '#F7F3EC',
            }}
          >
            The team behind Influzworld
          </h2>
          <p
            className="max-w-[52ch] text-base md:text-lg"
            style={{
              fontFamily: 'var(--home-sans)',
              color: 'rgba(247, 243, 236, 0.70)',
            }}
          >
            Built in India to give micro-creators, vetted editors, and D2C brands a calm, accountable production room.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {FOUNDERS.map((founder) => (
            <article
              key={founder.name}
              className="flex flex-col items-center text-center p-8 rounded-sm border"
              style={{
                backgroundColor: '#141414',
                borderColor: 'rgba(247, 243, 236, 0.12)',
              }}
            >
              <div
                aria-hidden="true"
                className="w-20 h-20 rounded-full flex items-center justify-center mb-5 border border-[#B08968]/50 select-none"
                style={{ background: founder.gradient }}
              >
                <span
                  style={{
                    fontFamily: 'var(--home-serif)',
                    fontStyle: 'italic',
                    fontSize: '1.65rem',
                    fontWeight: 500,
                    color: '#F7F3EC',
                  }}
                >
                  {founder.initials}
                </span>
              </div>

              <span
                className="text-xs uppercase tracking-[0.22em] px-3 py-1 rounded-full border mb-3"
                style={{
                  fontFamily: 'var(--home-sans)',
                  color: '#B08968',
                  borderColor: 'rgba(176, 137, 104, 0.35)',
                }}
              >
                {founder.role}
              </span>

              <h3
                style={{
                  fontFamily: 'var(--home-serif)',
                  fontWeight: 500,
                  fontSize: '1.5rem',
                  color: '#F7F3EC',
                }}
              >
                {founder.name}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
