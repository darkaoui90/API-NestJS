import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsNumber, Min } from 'class-validator';

/**
 * DTO d'une categorie de billet envoyee lors de la creation d'un evenement.
 * Le stock "remaining" n'est pas demande au client : il est initialise a "capacity".
 */
export class TicketCategoryDto {
  @ApiProperty({ example: 'VIP' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 150, description: 'Tarif (>= 0)' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 100, description: 'Capacite totale (>= 1)' })
  @IsInt()
  @Min(1)
  capacity: number;
}
