import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { isPrismaError } from '../common/is-prisma-error.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { ListBooksQueryDto } from './dto/list-books-query.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListBooksQueryDto) {
    const { genreId, search, page = 1, limit = 10 } = query;
    const where: Prisma.BookWhereInput = {};

    if (genreId !== undefined) where.genreId = genreId;
    if (search?.trim()) {
      const term = search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { author: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        orderBy: [{ title: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number) {
    this.assertId(id);
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) throw new NotFoundException(`Book ${id} not found`);
    return book;
  }

  async create(dto: CreateBookDto) {
    try {
      return await this.prisma.book.create({
        data: { ...dto, availableCopies: dto.totalCopies },
        include: { genre: true },
      });
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException('A book with that ISBN already exists');
      }
      if (isPrismaError(error, 'P2003')) {
        throw new BadRequestException('The selected genre does not exist');
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateBookDto) {
    this.assertId(id);
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('Provide at least one field to update');
    }

    const existing = await this.prisma.book.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Book ${id} not found`);
    if (dto.totalCopies !== undefined && dto.totalCopies < existing.availableCopies) {
      throw new BadRequestException(
        `totalCopies cannot be less than the ${existing.availableCopies} available copies`,
      );
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data: dto,
        include: { genre: true },
      });
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException('A book with that ISBN already exists');
      }
      if (isPrismaError(error, 'P2003')) {
        throw new BadRequestException('The selected genre does not exist');
      }
      if (isPrismaError(error, 'P2025')) throw new NotFoundException(`Book ${id} not found`);
      throw error;
    }
  }

  async remove(id: number) {
    this.assertId(id);
    try {
      return await this.prisma.book.delete({ where: { id } });
    } catch (error) {
      if (isPrismaError(error, 'P2025')) throw new NotFoundException(`Book ${id} not found`);
      throw error;
    }
  }

  private assertId(id: number) {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('id must be a positive integer');
    }
  }
}
