import { BadRequestException, PipeTransform, Injectable } from '@nestjs/common';
import { Types } from 'mongoose';

/**
 * Pipe personnalise qui verifie qu'une valeur est un ObjectId MongoDB valide.
 * Si l'identifiant est mal forme, on renvoie une erreur HTTP 400 (et non 500).
 * Usage : @Param('id', ParseObjectIdPipe) id: string
 */
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!Types.ObjectId.isValid(value)) {
      throw new BadRequestException(
        `L'identifiant "${value}" n'est pas un ObjectId MongoDB valide.`,
      );
    }
    return value;
  }
}
