import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { isPrismaError } from '../common/is-prisma-error.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: 'asc' } });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        space: true,
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('endTime must be later than startTime');
    }

    const date = new Date(`${dto.date}T00:00:00.000Z`);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const space = await tx.space.findUnique({ where: { id: dto.spaceId } });
        if (!space) throw new BadRequestException('The selected study space does not exist');

        const conflict = await tx.booking.findFirst({
          where: {
            spaceId: dto.spaceId,
            date,
            status: 'CONFIRMED',
            startTime: { lt: dto.endTime },
            endTime: { gt: dto.startTime },
          },
        });
        if (conflict) {
          throw new ConflictException('This space is already booked for that time');
        }

        return tx.booking.create({
          data: {
            userId,
            spaceId: dto.spaceId,
            date,
            startTime: dto.startTime,
            endTime: dto.endTime,
            status: 'CONFIRMED',
          },
          include: { space: true },
        });
      }, { isolationLevel: 'Serializable' });
    } catch (error) {
      if (error instanceof ConflictException || error instanceof BadRequestException) throw error;
      if (isPrismaError(error, 'P2034')) {
        throw new ConflictException('This space was booked by another request for that time');
      }
      if (isPrismaError(error, 'P2003')) {
        throw new BadRequestException('The selected study space does not exist');
      }
      throw error;
    }
  }
}
