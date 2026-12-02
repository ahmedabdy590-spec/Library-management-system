import { ConflictException } from '@nestjs/common';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  const transaction = vi.fn();
  const spaceFindUnique = vi.fn();
  const bookingFindFirst = vi.fn();
  const bookingCreate = vi.fn();
  const prisma = { $transaction: transaction };
  const service = new BookingsService(prisma as never);

  beforeEach(() => {
    vi.clearAllMocks();
    spaceFindUnique.mockResolvedValue({ id: 4, name: 'Room A' });
    bookingFindFirst.mockResolvedValue(null);
    bookingCreate.mockResolvedValue({ id: 11 });
    transaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback({
        space: { findUnique: spaceFindUnique },
        booking: { findFirst: bookingFindFirst, create: bookingCreate },
      }),
    );
  });

  it('rejects overlapping confirmed bookings and does not create another booking', async () => {
    bookingFindFirst.mockResolvedValue({ id: 9 });

    await expect(
      service.create(3, {
        spaceId: 4,
        date: '2026-12-10',
        startTime: '10:00',
        endTime: '11:00',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(bookingFindFirst).toHaveBeenCalledWith({
      where: {
        spaceId: 4,
        date: new Date('2026-12-10T00:00:00.000Z'),
        status: 'CONFIRMED',
        startTime: { lt: '11:00' },
        endTime: { gt: '10:00' },
      },
    });
    expect(bookingCreate).not.toHaveBeenCalled();
  });

  it('creates a confirmed booking when there is no overlapping booking', async () => {
    await expect(
      service.create(3, {
        spaceId: 4,
        date: '2026-12-10',
        startTime: '10:00',
        endTime: '11:00',
      }),
    ).resolves.toEqual({ id: 11 });

    expect(bookingCreate).toHaveBeenCalledWith({
      data: {
        userId: 3,
        spaceId: 4,
        date: new Date('2026-12-10T00:00:00.000Z'),
        startTime: '10:00',
        endTime: '11:00',
        status: 'CONFIRMED',
      },
      include: { space: true },
    });
  });
});
