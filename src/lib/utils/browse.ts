export const BROWSE_PAGE_SIZE = 48;

export const BROWSE_TYPES: { type: string; division: 'sight' | 'hearing'; label: string; noun: string }[] = [
  { type: 'photo',        division: 'sight',   label: 'Free Photos',        noun: 'photos' },
  { type: 'vector',       division: 'sight',   label: 'Free Vectors',       noun: 'vector graphics' },
  { type: 'illustration', division: 'sight',   label: 'Free Illustrations', noun: 'illustrations' },
  { type: 'video',        division: 'sight',   label: 'Free Stock Videos',  noun: 'stock videos' },
  { type: 'model',        division: 'sight',   label: 'Free 3D Models',     noun: '3D models' },
  { type: 'track',        division: 'hearing', label: 'Free Music',         noun: 'music tracks' },
];

/** Page numbers to link from a pager: first, last, a window around the current page, and every 10th page. */
export function pagerWindow(current: number, total: number): number[] {
  const set = new Set<number>([1, total]);
  for (let i = current - 3; i <= current + 3; i++) if (i >= 1 && i <= total) set.add(i);
  for (let i = 10; i <= total; i += 10) set.add(i);
  return [...set].sort((a, b) => a - b);
}
