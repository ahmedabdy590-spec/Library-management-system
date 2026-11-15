import { Type } from 'class-transformer';
import {
  IsInt,
  IsISBN,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  author!: string;

  @IsISBN()
  isbn!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  totalCopies!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  genreId!: number;
}
