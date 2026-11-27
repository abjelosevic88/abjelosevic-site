/**
 * Pocket Analytics tags (the counter reads them on click): `data-pocket-event` names the event and
 * every `data-pocket-prop-<key>` becomes a prop.
 */

/**
 * A link to pockethomelab.com: tagged as "Visit Pocket Homelab" with where it sits on this page, and
 * UTM tags so pockethomelab.com's own numbers show the visit came from here. Other links stay as they are.
 */
export function pocketLink(url: string, where: string): Record<string, string> {
  if (!/^https:\/\/(www\.)?pockethomelab\.com(\/|$)/.test(url)) return { href: url };
  const u = new URL(url);
  u.searchParams.set('utm_source', 'abjelosevic.com');
  u.searchParams.set('utm_medium', 'referral');
  u.searchParams.set('utm_campaign', 'portfolio');
  u.searchParams.set('utm_content', where);
  return { href: u.toString(), 'data-pocket-event': 'Visit Pocket Homelab', 'data-pocket-prop-where': where };
}

/** The CV link: counted as "Download CV" (besides the automatic File Download) with where it sits. */
export const cvTrack = (where: string) => ({ 'data-pocket-event': 'Download CV', 'data-pocket-prop-where': where });
