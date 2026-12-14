/**
 * Places for a race: the fewest steps wins and equal steps share a place (1, 2, 2, 4).
 * A search that found no route finishes after every search that did.
 */
export function rankTraces(lanes) {
  const failed = (lane) => ("route" in lane.trace && !lane.trace.route ? 1 : 0);
  const order = [...lanes].sort((a, b) => failed(a) - failed(b) || a.trace.finishAt - b.trace.finishAt);
  const places = new Map();
  order.forEach((lane, i) => {
    const before = order[i - 1];
    const tied = before && failed(before) === failed(lane) && before.trace.finishAt === lane.trace.finishAt;
    places.set(lane.algorithm.id, tied ? places.get(before.algorithm.id) : i + 1);
  });
  return { order, places };
}

export const ordinal = (n) => ["", "1st", "2nd", "3rd", "4th"][n] ?? `${n}th`;
