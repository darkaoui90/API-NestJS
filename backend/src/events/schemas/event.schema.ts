import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EventDocument = HydratedDocument<Event>;

/**
 * Categorie de billet integree (sous-document) dans un evenement.
 * Exemple : { name: "VIP", price: 150, capacity: 100, remaining: 100 }
 * - capacity : stock total initial
 * - remaining : stock restant (decremente a chaque reservation)
 */
@Schema({ _id: false })
export class TicketCategory {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, min: 1 })
  capacity: number;

  @Prop({ required: true, min: 0 })
  remaining: number;
}

export const TicketCategorySchema =
  SchemaFactory.createForClass(TicketCategory);

@Schema({ timestamps: true })
export class Event {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true, default: '' })
  description: string;

  // Categorie de l'evenement (ex: "concert", "sport", "theatre") -> sert au filtre.
  @Prop({ required: true, trim: true, index: true })
  category: string;

  @Prop({ required: true, trim: true })
  location: string;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  // Liste des categories de billets (avec tarifs et stocks).
  @Prop({ type: [TicketCategorySchema], default: [] })
  ticketCategories: TicketCategory[];
}

export const EventSchema = SchemaFactory.createForClass(Event);

// Index texte pour la recherche plein texte sur le titre et la description.
EventSchema.index({ title: 'text', description: 'text' });
