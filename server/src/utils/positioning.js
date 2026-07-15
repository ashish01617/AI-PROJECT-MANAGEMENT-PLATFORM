const GAP = 1024; // generous initial spacing so we rarely need to rebalance
const MIN_GAP = 1; // below this, positions are too close together — caller should rebalance

/**
 * Computes a position for an item being dropped between `before` and `after`
 * (either can be null/undefined for "at the start" / "at the end").
 *
 * Returns { position, needsRebalance } — if needsRebalance is true, the two
 * neighbors are close enough that inserting between them would eventually
 * lose float precision, and the caller should renumber the column.
 */
export const computePosition = (beforePos, afterPos) => {
  if (beforePos == null && afterPos == null) {
    return { position: GAP, needsRebalance: false };
  }
  if (beforePos == null) {
    return { position: afterPos - GAP, needsRebalance: false };
  }
  if (afterPos == null) {
    return { position: beforePos + GAP, needsRebalance: false };
  }

  const gap = afterPos - beforePos;
  if (gap < MIN_GAP) {
    return { position: (beforePos + afterPos) / 2, needsRebalance: true };
  }
  return { position: beforePos + gap / 2, needsRebalance: false };
};

/** Assigns evenly-spaced positions to an ordered array of docs, in place order given. */
export const rebalancePositions = (orderedIds) =>
  orderedIds.map((id, index) => ({ id, position: (index + 1) * GAP }));

export const INITIAL_GAP = GAP;
