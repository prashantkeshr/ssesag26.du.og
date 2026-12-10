import { getAllByType } from './relatedIndex';

/**
 * Items whose slug prefix identifies a single detail route unambiguously.
 * Used to emit redirect stubs for mistyped / legacy URLs such as
 * /hearing/pvid-33194 or /sight/pvid-33194 (no type segment) so they reach
 * the real page instead of a 404.
 */
const GROUPS: { division: 'sight' | 'hearing'; type: string }[] = [
  { division: 'sight',   type: 'video' },
  { division: 'sight',   type: 'model' },
  { division: 'hearing', type: 'track' },
];

export function getRedirectStubs(): { slug: string; to: string }[] {
  const out: { slug: string; to: string }[] = [];
  for (const g of GROUPS) {
    for (const it of getAllByType(g.division, g.type)) {
      out.push({ slug: it.slug, to: `/${g.division}/${g.type}/${it.slug}/` });
    }
  }
  return out;
}
