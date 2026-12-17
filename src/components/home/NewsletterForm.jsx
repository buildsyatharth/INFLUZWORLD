// src/components/home/NewsletterForm.jsx
// Client-side newsletter subscription form with validation, loading, success
// and error states plus an aria-live status message. Posts to /api/newsletter.
'use client';

import { useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function NewsletterForm({ headline, body, buttonLabel }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null); // { kind: 'loading' | 'success' | 'error', message: string }
  const [submitting, setSubmitting] = useState(false);

  const clearStatus = () => setStatus(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = email.trim();

    if (!value) {
      setStatus({ kind: 'error', message: 'Please enter your email address.' });
      return;
    }
    if (!EMAIL_RE.test(value)) {
      setStatus({ kind: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    setSubmitting(true);
    setStatus({ kind: 'loading', message: 'Subscribing…' });

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value }),
      });
      const json = (await response.json().catch(() => ({}))) || {};

      if (!response.ok) {
        setStatus({
          kind: 'error',
          message: json.error && json.error.message ? json.error.message : 'Could not subscribe. Please try again.',
        });
        setSubmitting(false);
        return;
      }

      setEmail('');
      setSubmitting(false);
      setStatus({ kind: 'success', message: "You're subscribed — thanks." });
    } catch {
      setSubmitting(false);
      setStatus({ kind: 'error', message: 'Could not subscribe. Please try again.' });
    }
  };

  return (
    <div className="home-newsletter text-center">
      <h2 className="home-newsletter-heading">{headline}</h2>
      <p className="home-newsletter-body">{body}</p>
      <form onSubmit={handleSubmit} className="home-newsletter-form" noValidate>
        <label className="home-newsletter-label" htmlFor="newsletter-email">
          Email address
        </label>
        <div className="home-newsletter-input-wrap flex flex-col sm:flex-row gap-8 items-start sm:items-center">
          <input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status) clearStatus();
            }}
            placeholder="you@example.com"
            className="home-newsletter-input flex-1 min-w-0"
            required
            disabled={submitting}
          />
          <button
            type="submit"
            className="home-newsletter-button shrink-0"
            disabled={submitting}
          >
            {submitting ? 'Subscribing…' : buttonLabel}
          </button>
        </div>
        {status && (
          <p
            className="home-newsletter-status"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {status.message}
          </p>
        )}
      </form>
    </div>
  );
}
