/**
 * Ad configuration. Everything is OFF until `enabled` is true AND a publisher id
 * and slot id are filled in (after the ad account has approved the site).
 */
export const ADS = {
  enabled: false,
  /** e.g. 'ca-pub-1234567890123456' */
  client: 'ca-pub-3931641803753784',
  /** In-feed (native) ad unit id created in the ad account. */
  feedSlot: '',
  /** Optional layout key that matches the in-feed unit's style (from the ad account). */
  feedLayoutKey: '',
  /** Visible tag on every ad — required by ad-network policies. Keep it. */
  label: 'Ad',
  /** An ad appears after a random number of items between these two values. */
  everyMin: 9,
  everyMax: 15,
  /** Never put more than this many ads in one grid. */
  maxPerGrid: 4,
} as const;

export const adsActive = (): boolean => ADS.enabled && !!ADS.client && !!ADS.feedSlot;
