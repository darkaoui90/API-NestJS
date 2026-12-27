import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import { TicketCategoryDto } from './ticket-category.dto';

export class CreateEventDto {
  @ApiProperty({ example: 'Concert de jazz' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Une soiree jazz exceptionnelle', required: false })
  @IsString()
  description?: string;

  @ApiProperty({ example: 'concert' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ example: 'Casablanca' })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({ example: '2026-06-01T20:00:00.000Z' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-06-01T23:00:00.000Z' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ type: [TicketCategoryDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TicketCategoryDto)
  ticketCategories: TicketCategoryDto[];
}
