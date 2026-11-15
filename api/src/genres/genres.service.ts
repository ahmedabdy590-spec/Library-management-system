import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { isPrismaError } from '../common/is-prisma-error.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.genre.findMany({
      include: { _count: { select: { books: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    this.assertId(id);
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: { _count: { select: { books: true } } },
    });
    if (!genre) throw new NotFoundException(`Genre ${id} not found`);
    return genre;
  }

  async create(dto: CreateGenreDto) {
    try {
      return await this.prisma.genre.create({ data: dto });
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException('A genre with that name or slug already exists');
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateGenreDto) {
    this.assertId(id);
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('Provide at least one field to update');
    }
    try {
      return await this.prisma.genre.update({ where: { id }, data: dto });
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException('A genre with that name or slug already exists');
      }
      if (isPrismaError(error, 'P2025')) throw new NotFoundException(`Genre ${id} not found`);
      throw error;
    }
  }

  async remove(id: number) {
    this.assertId(id);
    try {
      return await this.prisma.genre.delete({ where: { id } });
    } catch (error) {
      if (isPrismaError(error, 'P2025')) throw new NotFoundException(`Genre ${id} not found`);
      if (isPrismaError(error, 'P2003')) {
        throw new ConflictException('Move or remove this genre’s books before deleting it');
      }
      throw error;
    }
  }

  private assertId(id: number) {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('id must be a positive integer');
    }
  }
}
