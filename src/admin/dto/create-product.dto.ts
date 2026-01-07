import {
  IsString,
  IsNumber,
  IsOptional,
  IsPositive,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  name!: string;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  price!: number;

  @IsNumber()
  categoryId!: number;

  @IsOptional()
  @IsString()
  description!: string;

  @IsOptional()
  @IsNumber()
  @IsInt()
  primary?: number;
}
