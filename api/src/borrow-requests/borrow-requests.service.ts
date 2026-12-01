import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { calculateFine } from './fine-calculator.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';

const allowedTransitions: Record<BorrowStatus, BorrowStatus[]> = {
  REQUESTED: ['APPROVED', 'REJECTED', 'CANCELLED'],
  APPROVED: ['BORROWED', 'CANCELLED'],
  BORROWED: ['RETURNED', 'OVERDUE'],
  OVERDUE: ['RETURNED'],
  RETURNED: [],
  REJECTED: [],
  CANCELLED: [],
};

const LOAN_DAYS = 14;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
      select: { id: true, title: true, author: true, availableCopies: true },
    });

    if (!book) throw new NotFoundException(`Book ${dto.bookId} not found`);
    if (book.availableCopies < 1) {
      throw new ConflictException('There are no available copies of this book');
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
      include: { book: true },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: { select: { id: true, genre: true } },
      },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('id must be a positive integer');
    }

    return this.prisma.$transaction(async (tx) => {
      const request = await tx.borrowRequest.findUnique({ where: { id } });
      if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

      if (!allowedTransitions[request.status].includes(dto.status)) {
        throw new BadRequestException(
          `Cannot change a borrow request from ${request.status} to ${dto.status}`,
        );
      }

      if (dto.status === BorrowStatus.APPROVED) {
        const reservation = await tx.book.updateMany({
          where: { id: request.bookId, availableCopies: { gt: 0 } },
          data: { availableCopies: { decrement: 1 } },
        });
        if (reservation.count !== 1) {
          throw new ConflictException('There are no available copies to approve this request');
        }
      }

      const updateData: {
        status: BorrowStatus;
        dueDate?: Date;
        returnDate?: Date;
        fineAmount?: number;
      } = { status: dto.status };

      if (dto.status === BorrowStatus.BORROWED) {
        const dueDate = dto.dueDate ? new Date(dto.dueDate) : new Date();
        if (!dto.dueDate) dueDate.setDate(dueDate.getDate() + LOAN_DAYS);
        updateData.dueDate = dueDate;
      }

      if (dto.status === BorrowStatus.CANCELLED && request.status === BorrowStatus.APPROVED) {
        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      if (dto.status === BorrowStatus.RETURNED) {
        if (!request.dueDate) {
          throw new BadRequestException('This request has no due date; mark it as borrowed first');
        }
        const returnDate = new Date();
        updateData.returnDate = returnDate;
        updateData.fineAmount = calculateFine(request.dueDate, returnDate);
        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: updateData,
        include: {
          user: { select: { id: true, name: true, email: true } },
          book: { select: { id: true, title: true, author: true } },
        },
      });
    });
  }
}
