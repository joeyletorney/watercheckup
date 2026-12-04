'use client';

import { useId, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { trackEvent, trackReportEmailSignup } from '@/lib/track-event';

type Props = {
  zip: string;
  supplierName: string;
  city?: string;
  state?: string;
  pwsid?: string;
};

export function SupplierUpdatesSignup({ zip, supplierName, city, state, pwsid }: Props) {
  const headingId = useId();
  const emailId = useId();
  const contextId = useId();
  const hintId = useId();
  const consentId = useId();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const supplier = supplierName.trim() || 'your water supplier';
  const contextLine = `ZIP ${zip} · ${supplier}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          zip,
          city: city?.trim() || undefined,
          state: state?.trim() || undefined,
          pwsid: pwsid?.trim() || undefined,
          supplierName: supplierName.trim() || undefined,
          weekly: true,
          source: 'zip-report',
        }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        setError(
          typeof result.error === 'string' && result.error
            ? result.error
            : response.status === 429
              ? 'Too many signup attempts. Please wait a minute and try again.'
              : 'Could not subscribe. Please try again shortly.',
        );
        return;
      }
      setSent(true);
      const extra = {
        state: state?.trim() || undefined,
        pwsid: pwsid?.trim() || undefined,
      };
      trackEvent('zip_report_signup', extra);
      trackReportEmailSignup('zip-report', extra);
    } catch {
      setError(
        controller.signal.aborted
          ? 'This request took too long. Please try again shortly.'
          : 'Could not subscribe. Please check your connection and try again.',
      );
    } finally {
      clearTimeout(timeout);
      setSending(false);
    }
  }

  return (
    <section
      className="wc-supplier-updates"
      aria-labelledby={headingId}
      data-wc-signup="zip-report"
    >
      <h2 id={headingId} className="wc-supplier-updates-heading">
        Get my water report and weekly tips
      </h2>
      <p className="wc-supplier-updates-body">
        We&apos;ll email you a free water report for ZIP {zip} plus the weekly WaterCheckup newsletter.
        One-click unsubscribe.
      </p>
      <p id={contextId} className="wc-supplier-updates-context">
        {contextLine}
      </p>
      {sent ? (
        <p role="status" className="wc-supplier-updates-success">
          Thanks, check your inbox for your report
        </p>
      ) : (
        <form onSubmit={submit} aria-busy={sending} aria-describedby={`${contextId} ${hintId} ${consentId}`}>
          <div className="wc-supplier-updates-form">
            <label htmlFor={emailId} className="sr-only">
              Email address
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              required
              inputMode="email"
              value={email}
              disabled={sending}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              aria-describedby={`${contextId} ${hintId}`}
            />
            <button type="submit" disabled={sending || !email.includes('@')}>
              {sending ? '…' : 'Send me my report'}
            </button>
          </div>
          <p id={hintId} className="wc-supplier-updates-hint">
            Public EPA data, not a test of your tap.
          </p>
          <p id={consentId} className="wc-supplier-updates-consent">
            By signing up you&apos;ll get this ZIP report and the weekly WaterCheckup newsletter.{' '}
            <Link href="/privacy">Privacy policy</Link>
          </p>
        </form>
      )}
      {error ? (
        <p role="alert" className="wc-supplier-updates-error">
          {error}
        </p>
      ) : null}
    </section>
  );
}
