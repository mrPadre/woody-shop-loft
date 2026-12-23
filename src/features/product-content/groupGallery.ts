/**
 * Keep the editorial order. A full spread holds five photos. Split the
 * last six or seven into two balanced spreads instead of a short tail.
 */
export function groupGallery<T>(images: readonly T[]): T[][] {
  const groups: T[][] = [];
  for (let start = 0; start < images.length; ) {
    const remaining = images.length - start;
    const size = remaining === 6 || remaining === 7 ? remaining - 3 : Math.min(5, remaining);
    groups.push(images.slice(start, start + size));
    start += size;
  }
  return groups;
}
