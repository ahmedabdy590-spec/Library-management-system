import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  it('returns zero when a book is returned on time', () => {
    const dueDate = new Date('2026-01-10T00:00:00.000Z');
    const returnDate = new Date('2026-01-10T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('charges the daily rate for each day late', () => {
    const dueDate = new Date('2026-01-10T00:00:00.000Z');
    const returnDate = new Date('2026-01-13T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(30);
  });
});
