import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { decisions, reportTypes, parseInquiry, inquiryMessage } from '../lib/review-request';

const valid = { email: 'buyer+water@example.org', report: reportTypes[0], decision: decisions[0] };
test('all public request combinations arrive as unpaid inquiries', () => {
  for (const report of reportTypes) for (const decision of decisions) {
    const data = { ...valid, report, decision };
    assert.deepEqual(parseInquiry(data), data);
    const message = inquiryMessage(data);
    assert.ok(message.includes(decision) && message.includes(report));
    assert.match(message, /No payment collected/);
    assert.match(message, /\$29\.95/);
    assert.match(message, /I leave affiliate links out of your paid review\./);
  }
});
test('rejects extra fields, addresses with header injection and free-form values', () => {
  for (const invalid of [null, [], {}, { ...valid, to: 'other@example.com' }, { ...valid, file: 'x' },
    { ...valid, decision: 'invalid' }, { ...valid, report: 'extra' }, { ...valid, email: 'bad' },
    { ...valid, email: 'a@example.org\r\nBcc:x@example.com' }, { ...valid, email: 'x'.repeat(250) + '@example.org' }])
    assert.equal(parseInquiry(invalid), null);
});
