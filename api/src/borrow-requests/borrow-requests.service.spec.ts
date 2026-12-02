import { BadRequestException, ConflictException } from '@nestjs/common';
import { BorrowStatus } from '../generated/prisma/client.js';
import { BorrowRequestsService } from './borrow-requests.service.js';

describe('BorrowRequestsService', () => {
  const bookFindUnique = vi.fn();
  const borrowRequestCreate = vi.fn();
  const borrowRequestFindUnique = vi.fn();
  const borrowRequestUpdate = vi.fn();
  const bookUpdateMany = vi.fn();
  const bookUpdate = vi.fn();
  const transaction = vi.fn();
  const prisma = {
    book: { findUnique: bookFindUnique },
    borrowRequest: { create: borrowRequestCreate },
    $transaction: transaction,
  };
  const service = new BorrowRequestsService(prisma as never);

  beforeEach(() => {
    vi.clearAllMocks();
    bookFindUnique.mockResolvedValue({
      id: 5,
      title: 'Dune',
      author: 'Frank Herbert',
      availableCopies: 2,
    });
    borrowRequestCreate.mockResolvedValue({ id: 20 });
    borrowRequestFindUnique.mockResolvedValue({
      id: 20,
      bookId: 5,
      status: BorrowStatus.REQUESTED,
      dueDate: null,
    });
    bookUpdateMany.mockResolvedValue({ count: 1 });
    borrowRequestUpdate.mockResolvedValue({ id: 20, status: BorrowStatus.APPROVED });
    transaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback({
        borrowRequest: { findUnique: borrowRequestFindUnique, update: borrowRequestUpdate },
        book: { updateMany: bookUpdateMany, update: bookUpdate },
      }),
    );
  });

  it('creates a request with title and author copied from the current book record', async () => {
    await service.create(7, { bookId: 5 });

    expect(borrowRequestCreate).toHaveBeenCalledWith({
      data: {
        userId: 7,
        bookId: 5,
        bookTitle: 'Dune',
        bookAuthor: 'Frank Herbert',
      },
      include: { book: true },
    });
  });

  it('does not create a request when no copies are available', async () => {
    bookFindUnique.mockResolvedValue({ id: 5, availableCopies: 0 });

    await expect(service.create(7, { bookId: 5 })).rejects.toBeInstanceOf(ConflictException);
    expect(borrowRequestCreate).not.toHaveBeenCalled();
  });

  it('reserves one available copy when a librarian approves a request', async () => {
    await service.updateStatus(20, { status: BorrowStatus.APPROVED });

    expect(bookUpdateMany).toHaveBeenCalledWith({
      where: { id: 5, availableCopies: { gt: 0 } },
      data: { availableCopies: { decrement: 1 } },
    });
    expect(borrowRequestUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: BorrowStatus.APPROVED } }),
    );
  });

  it('rejects an invalid status transition without changing the request', async () => {
    await expect(
      service.updateStatus(20, { status: BorrowStatus.RETURNED }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(borrowRequestUpdate).not.toHaveBeenCalled();
    expect(bookUpdate).not.toHaveBeenCalled();
  });
});
