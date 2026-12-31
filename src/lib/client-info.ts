import { headers } from 'next/headers';

export type ClientInfo = {
  userAgent: string;
  ip: string;
};

const USER_AGENT_MAX_LENGTH = 500; // Session.USER_AGENT column size

/**
 * Browser (User-Agent) and IP address of the current request, used to bind a
 * session to the browser and network it was created from. Server only.
 *
 * IP address: the last entry of X-Forwarded-For. Next.js puts the socket address
 * there when the header is absent, and a reverse proxy (IIS, nginx, Ingress...)
 * appends the address it received the request from, so the last entry is the
 * client with no proxy or one proxy. Behind two or more proxies it would be a
 * proxy's address. With no proxy, a client could send its own X-Forwarded-For
 * value, so the IP check can only be trusted behind a reverse proxy.
 */
export async function getClientInfo(): Promise<ClientInfo> {
  const h = await headers();

  const userAgent = (h.get('user-agent') ?? '').slice(0, USER_AGENT_MAX_LENGTH);

  const forwarded = (h.get('x-forwarded-for') ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  const raw = forwarded.at(-1) ?? '';

  return { userAgent, ip: normalizeIp(raw) };
}

/** "::ffff:192.168.1.5" (IPv4 seen through an IPv6 socket) -> "192.168.1.5" */
function normalizeIp(ip: string): string {
  return ip.startsWith('::ffff:') && ip.includes('.') ? ip.slice('::ffff:'.length) : ip;
}
