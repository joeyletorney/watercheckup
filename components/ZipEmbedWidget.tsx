'use client';

import { useState, type FormEvent } from 'react';
import { referrerHostFrom, widgetPoweredByUrl, widgetReportUrl } from '@/lib/widget-embed';

export function ZipEmbedWidget() {
  const [zip, setZip] = useState('');
  const [error, setError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = zip.replace(/\D/g, '').slice(0, 5);
    if (!/^\d{5}$/.test(value)) {
      setError('Enter a 5-digit US ZIP code.');
      return;
    }
    setError('');
    const referrer = referrerHostFrom(typeof document !== 'undefined' ? document.referrer : '');
    const url = widgetReportUrl(value, referrer);
    window.open(url, '_blank', 'noopener');
  }

  const reportAction = /^\d{5}$/.test(zip.replace(/\D/g, '').slice(0, 5))
    ? widgetReportUrl(zip.replace(/\D/g, '').slice(0, 5), '')
    : 'https://watercheckup.com/search';

  return (
    <div className="wc-embed-widget">
      <p className="wc-embed-widget-eyebrow">FREE TAP WATER REPORT</p>
      <p className="wc-embed-widget-title">What&apos;s in your tap water?</p>
      <form action={reportAction} method="get" target="_blank" onSubmit={submit}>
        <label htmlFor="wc-embed-zip" className="sr-only">
          5-digit ZIP code
        </label>
        <div className="wc-embed-widget-row">
          <input
            id="wc-embed-zip"
            name="q"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            pattern="[0-9]{5}"
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
            placeholder="ZIP code"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'wc-embed-zip-error' : undefined}
          />
          <button type="submit">Check ZIP</button>
        </div>
        <input type="hidden" name="utm_source" value="widget" />
        <input type="hidden" name="utm_medium" value="embed" />
      </form>
      {error ? (
        <p id="wc-embed-zip-error" role="alert" className="wc-embed-widget-error">
          {error}
        </p>
      ) : null}
      <a className="wc-embed-widget-credit" href={widgetPoweredByUrl()}>
        Powered by WaterCheckup
      </a>
    </div>
  );
}
