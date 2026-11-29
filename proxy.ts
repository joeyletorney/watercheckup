import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { apexRedirectUrl } from '@/lib/apex-redirect'
import { frameHeadersForPath, isEmbedPath } from '@/lib/frame-headers'
import { legacyWaterRedirectPath } from '@/lib/legacy-water-redirects'
import { rewriteQuizSourceQuery } from '@/lib/quiz-entry'

/** Aggressive SEO / scraper bots that burn function invocations without ranking value. */
const BLOCKED_USER_AGENTS = [
  /SERankingBacklinksBot/i,
  /SEMrushBot/i,
  /AhrefsBot/i,
  /Majestic/i,
  /DotBot/i,
  /MJ12bot/i,
  /BLEXBot/i,
  /DataForSeoBot/i,
  /PetalBot/i,
  /Bytespider/i,
]

function withFrameHeaders(response: NextResponse, pathname: string) {
  for (const [key, value] of Object.entries(frameHeadersForPath(pathname))) {
    response.headers.set(key, value)
  }
  return response
}

export function proxy(request: NextRequest) {
  const url = new URL(request.url)
  if (url.hostname === 'www.watercheckup.com') {
    return NextResponse.redirect(apexRedirectUrl(request.url), 308)
  }

  const quizRewrite = rewriteQuizSourceQuery(url)
  if (quizRewrite) {
    return withFrameHeaders(NextResponse.redirect(quizRewrite, 308), quizRewrite.pathname)
  }

  const legacyPath = legacyWaterRedirectPath(url.pathname)
  if (legacyPath && legacyPath !== url.pathname.replace(/\/+$/, '')) {
    url.pathname = legacyPath
    return NextResponse.redirect(url, 308)
  }

  const userAgent = request.headers.get('user-agent') ?? ''

  if (BLOCKED_USER_AGENTS.some((pattern) => pattern.test(userAgent))) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-wc-pathname', url.pathname)
  if (isEmbedPath(url.pathname)) requestHeaders.set('x-wc-embed', '1')

  return withFrameHeaders(NextResponse.next({ request: { headers: requestHeaders } }), url.pathname)
}

export const config = {
  // Skip static assets so proxy only runs where it can save expensive work
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|xml)$).*)',
  ],
}
