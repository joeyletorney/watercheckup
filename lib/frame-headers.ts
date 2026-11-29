/** Framing policy: only /embed/* may be iframed by third-party sites. */

export function isEmbedPath(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, '') || '/';
  return path === '/embed/zip' || path.startsWith('/embed/');
}

export function frameHeadersForPath(pathname: string): Record<string, string> {
  if (isEmbedPath(pathname)) {
    return {
      'Content-Security-Policy': 'frame-ancestors *',
    };
  }
  return {
    'X-Frame-Options': 'SAMEORIGIN',
    'Content-Security-Policy': "frame-ancestors 'self'",
  };
}
