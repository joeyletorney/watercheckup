'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { decisions, reportTypes, reviewPrice } from '@/lib/review-request';
import { trackEvent } from '@/lib/track-event';
import styles from './review.module.css';

export default function ReviewRequest() {
  const [state, setState] = useState<'idle'|'sending'|'sent'|'error'>('idle');
  const preview = process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview';
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (preview || state === 'sending') return;
    const form = new FormData(e.currentTarget);
    setState('sending');
    try {
      const result = await fetch('/api/review-request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: String(form.get('email')).trim(), report: form.get('report'), decision: form.get('decision') }),
      });
      if (!result.ok || !(await result.json()).ok) throw new Error('Unconfirmed');
    } catch {
      setState('error');
      return;
    }
    setState('sent');
    trackEvent('personal_review_requested', { source: 'review_page' });
  }

  return (
    <section id="request" className={styles.card} aria-labelledby="request-title">
      <h2 id="request-title">Get my second opinion</h2>
      <p className={styles.price}>{reviewPrice} · One time</p>
      <p role="status">{state === 'sent' ? 'Request received. Look for my reply with timing, payment and instructions for sharing your report. You haven’t been charged.' : 'First, tell me what you need. I’ll reply with timing, payment details and how to send your report. No charge today.'}</p>
      {state !== 'sent' && (
        <form method="post" action="/api/review-request" onSubmit={submit}>
          <label htmlFor="review-kind">What do you have?</label>
          <select id="review-kind" name="report" required defaultValue="">
            <option value="" disabled>Select a report</option>
            {reportTypes.map(item => <option key={item}>{item}</option>)}
          </select>
          <label htmlFor="review-goal">Where can I help?</label>
          <select id="review-goal" name="decision" required defaultValue="">
            <option value="" disabled>Select a question</option>
            {decisions.map(item => <option key={item}>{item}</option>)}
          </select>
          <label htmlFor="review-email">Your email</label>
          <input id="review-email" name="email" type="email" maxLength={254} autoComplete="email" required />
          <button type="submit" className={styles.button} disabled={preview || state === 'sending'}>
            {preview ? 'Preview only · Requests off' : state === 'sending' ? 'Sending…' : 'Request my review →'}
          </button>
          {state === 'error' && <p className={styles.error} role="alert">We couldn’t confirm delivery. Email <a href="mailto:joe@letorney.com?subject=WaterCheckup%20review%20request">joe@letorney.com</a> with your request. Please leave out attachments and card details.</p>}
          <p className={styles.note}>Your request goes to Joe by email. This form takes no files or card details and won’t sign you up for a newsletter. <Link href="/privacy">Privacy</Link></p>
        </form>
      )}
    </section>
  );
}
