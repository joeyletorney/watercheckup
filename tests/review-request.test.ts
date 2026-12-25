import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { decisions, reportTypes, parseInquiry, inquiryMessage } from '../lib/review-request';

const valid = { email: 'buyer+water@example.org', report: reportTypes[0], decision: decisions[0] };
const noAffiliatePromise = /leave affiliate links out|without affiliate|no affiliate|affiliate-free/i;

test('all public request combinations arrive as unpaid inquiries', () => {
  for (const report of reportTypes) for (const decision of decisions) {
    const data = { ...valid, report, decision };
    assert.deepEqual(parseInquiry(data), data);
    const message = inquiryMessage(data);
    assert.ok(message.includes(decision) && message.includes(report));
    assert.match(message, /No payment collected/);
    assert.match(message, /\$29\.95/);
    assert.match(message, /one-page written review by email/);
    assert.match(message, /There is no phone or video call/);
    assert.match(message, /If you include product links in a solicited review email, disclose commissions/);
    assert.match(message, /Keep Amazon affiliate links out of PDF attachments/);
    assert.doesNotMatch(message, noAffiliatePromise);
  }
});
test('rejects extra fields, addresses with header injection and free-form values', () => {
  for (const invalid of [null, [], {}, { ...valid, to: 'other@example.com' }, { ...valid, file: 'x' },
    { ...valid, decision: 'invalid' }, { ...valid, report: 'extra' }, { ...valid, email: 'bad' },
    { ...valid, email: 'a@example.org\r\nBcc:x@example.com' }, { ...valid, email: 'x'.repeat(250) + '@example.org' }])
    assert.equal(parseInquiry(invalid), null);
});
test('paid review pages disclose commissions and promise a written email, not a call', () => {
  const page = readFileSync(join(process.cwd(), 'app/review/page.tsx'), 'utf8');
  const form = readFileSync(join(process.cwd(), 'app/review/ReviewRequest.tsx'), 'utf8');
  const ops = readFileSync(join(process.cwd(), 'lib/review-request.ts'), 'utf8');
  const terms = readFileSync(join(process.cwd(), 'app/terms/page.tsx'), 'utf8');
  for (const blob of [page, form, ops, terms]) assert.doesNotMatch(blob, noAffiliatePromise);
  assert.match(page, /WaterCheckup may earn a commission when you buy through links on the site or links I share in your review email, at no extra cost to you\./);
  assert.match(page, /I recommend products I genuinely stand behind, name the exact model so you can buy it anywhere, and as an Amazon Associate I earn from qualifying purchases\./);
  assert.match(page, /I send it by email\. There is no phone or video call\./);
  assert.match(page, /I write your review and send it by email\. There is no phone or video call\./);
  assert.match(terms, /The review is written and sent by email\. There is\s+no phone or video call\./);
  assert.match(terms, /If product links are included in a solicited review email, commissions are\s+disclosed\. Amazon affiliate links stay out of PDF attachments\./);
});
