const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;

/** Calculates a fine using server-owned dates. The rate is currency units per late day. */
export function calculateFine(dueDate: Date, returnDate: Date, ratePerDay = 10): number {
  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / MILLISECONDS_PER_DAY),
  );
  return daysLate * ratePerDay;
}
