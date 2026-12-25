export const reportTypes = ['Utility report', 'Home or well lab results', 'Not sure yet'] as const;
export const decisions = ['Understand my results', 'Check my current filter', 'Compare treatment options', 'Check a dealer quote'] as const;
export const reviewPrice = '$29.95';

export type Inquiry = { email: string; report: string; decision: string };

export function parseInquiry(value: unknown): Inquiry | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const obj = value as Record<string, unknown>;
  if (Object.keys(obj).some(k => !['email', 'report', 'decision'].includes(k))) return null;
  const { email, report, decision } = obj;
  if (typeof email !== 'string' || email.length > 254 || !/^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)
    || /\s|\.\./.test(email) || !reportTypes.some(r => r === report) || !decisions.some(d => d === decision)) return null;
  return { email, report: String(report), decision: String(decision) };
}

export function inquiryMessage(order: Inquiry) {
  return [
    'New personal water review inquiry. No payment collected.',
    'Reply to: ' + order.email, 'Report: ' + order.report, 'Goal: ' + order.decision,
    '',
    'Confirm availability and timing, explain how to share a redacted report and optional quote, and arrange the one-time ' + reviewPrice + ' payment.',
    'Do not ask for card details by email. Send the customer your own one-page written review by email. There is no phone or video call.',
    'If you include product links in a solicited review email, disclose commissions. Keep Amazon affiliate links out of PDF attachments.',
  ].join('\n');
}
