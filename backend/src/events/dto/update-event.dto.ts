import { PartialType } from '@nestjs/swagger';
import { CreateEventDto } from './create-event.dto';

/**
 * Mise a jour partielle : tous les champs de CreateEventDto deviennent optionnels.
 * Utilise pour PATCH /events/:id
 */
export class UpdateEventDto extends PartialType(CreateEventDto) {}
