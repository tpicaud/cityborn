import type { IncomingHttpHeaders } from 'node:http';

export function resolveClientIpFromHeaders(
  headers: IncomingHttpHeaders,
  fallbackAddress: string,
): string {
  const forwardedFor: string | string[] | undefined =
    headers['x-forwarded-for'];
  const rawValue: string | undefined = Array.isArray(forwardedFor)
    ? forwardedFor.join(',')
    : forwardedFor;
  const trustedHop: string | undefined = rawValue?.split(',').at(-1)?.trim();

  return trustedHop && trustedHop.length > 0 ? trustedHop : fallbackAddress;
}
