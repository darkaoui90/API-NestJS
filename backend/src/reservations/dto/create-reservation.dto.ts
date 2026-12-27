import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';

export class CreateReservationDto {
  @ApiProperty({ example: '665f1b2c3d4e5f6a7b8c9d0e' })
  @IsMongoId()
  eventId: string;

  @ApiProperty({ example: 'VIP' })
  @IsString()
  @IsNotEmpty()
  ticketCategoryName: string;

  @ApiProperty({ example: 2, description: 'Nombre de places (>= 1)' })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: 'Amine Darkaoui' })
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @ApiProperty({ example: 'amine@example.com' })
  @IsEmail()
  customerEmail: string;
}
