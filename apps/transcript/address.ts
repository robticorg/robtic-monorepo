// Transcripts and bulk delete pages open on discord.robtic.org: the dashboard's API decides who may read them, and its
// session exists only on that address. robtic.org still gets the links already posted in Discord, so a page asked for
// there is sent to the same path on the dashboard's address, which fetches it from here (robtic-discord).

const DASHBOARD_ORIGIN = (process.env.ROBTIC_DISCORD_ORIGIN || 'https://discord.robtic.org').replace(/\/$/, '');
const OLD_HOSTS = new Set(['robtic.org', 'www.robtic.org']);

/** Where a page asked for on robtic.org lives now; null on any other host (the dashboard itself asks by container name). */
export function dashboardAddress(req: Request): string | null {
    if (!OLD_HOSTS.has((req.headers.get('host') ?? '').toLowerCase())) return null;
    const { pathname, search } = new URL(req.url);
    return `${DASHBOARD_ORIGIN}${pathname}${search}`;
}
