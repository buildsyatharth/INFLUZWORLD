'use client';

import Link from 'next/link';

import { getJournal } from '@/lib/data';
import homeContent from '@/data/homeContent';
import TextReveal from './TextReveal';

const journalItems = getJournal();

export default function HomeJournal() {
  return (
    <section id="journal" className="home-section">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col items-center gap-3 mb-12 text-center">
          <TextReveal tag="span" animation={homeContent.animation}>
            From the journal
          </TextReveal>
          <h2 className="home-section-headline mb-3">
            <TextReveal tag="span" animation={homeContent.animation}>
              {homeContent.journal.title}
            </TextReveal>
          </h2>
          <span className="home-accent-line block">
            <TextReveal tag="span" animation={homeContent.animation}>
              {homeContent.journal.accent}
            </TextReveal>
          </span>
        </div>

        <div className="home-journal-grid">
          {journalItems.map((item) => (
            <article key={item.id} className="home-journal-card">
              <div className="home-journal-img">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  width={900}
                  height={600}
                  onError={(e) => {
                    e.target.onError = null;
                    e.target.src = '/home/placeholder.webp';
                  }}
                />
              </div>
              <div className="home-journal-body">
                <span className="home-journal-date">{item.date}</span>
                <h3 className="home-journal-title">
                  <TextReveal tag="span" animation={homeContent.animation}>
                    {item.title}
                  </TextReveal>
                </h3>
                <p className="home-journal-excerpt">
                  <TextReveal tag="span" animation={homeContent.animation}>
                    {item.excerpt}
                  </TextReveal>
                </p>
                <Link href={item.to} className="home-link inline-block">
                  <span className="home-link-dash">—</span> Read note
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
