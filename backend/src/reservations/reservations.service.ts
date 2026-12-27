import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from '../events/schemas/event.schema';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { QueryReservationsDto } from './dto/query-reservations.dto';
import {
  Reservation,
  ReservationDocument,
  ReservationStatus,
} from './schemas/reservation.schema';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<ReservationDocument>,
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
  ) {}

  /**
   * Cree une reservation en respectant les regles metier :
   * 1. L'evenement doit exister (sinon 404).
   * 2. La categorie de billet choisie doit exister (sinon 400).
   * 3. Le stock restant doit etre suffisant (sinon 409).
   * La decrementation du stock est faite de facon ATOMIQUE via findOneAndUpdate
   * avec la condition "remaining >= quantity" : impossible de vendre deux fois
   * la meme place, meme sous forte concurrence.
   */
  async create(dto: CreateReservationDto): Promise<ReservationDocument> {
    const { eventId, ticketCategoryName, quantity } = dto;

    // 1. Existence de l'evenement
    const event = await this.eventModel.findById(eventId).exec();
    if (!event) {
      throw new NotFoundException(`Evenement ${eventId} introuvable.`);
    }

    // 2. Existence de la categorie de billet
    const category = event.ticketCategories.find(
      (tc) => tc.name === ticketCategoryName,
    );
    if (!category) {
      throw new BadRequestException(
        `Categorie de billet "${ticketCategoryName}" inexistante pour cet evenement.`,
      );
    }

    // 3. Decrementation atomique du stock (condition: remaining >= quantity)
    const updated = await this.eventModel
      .findOneAndUpdate(
        {
          _id: eventId,
          'ticketCategories.name': ticketCategoryName,
          'ticketCategories.remaining': { $gte: quantity },
        },
        { $inc: { 'ticketCategories.$.remaining': -quantity } },
        { new: true },
      )
      .exec();

    if (!updated) {
      // Le seul cas restant : stock insuffisant.
      throw new ConflictException(
        `Stock insuffisant pour la categorie "${ticketCategoryName}".`,
      );
    }

    const unitPrice = category.price;
    const reservation = new this.reservationModel({
      event: event._id,
      ticketCategoryName,
      quantity,
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      unitPrice,
      totalPrice: unitPrice * quantity,
      status: ReservationStatus.CONFIRMED,
    });

    return reservation.save();
  }

  /**
   * Liste filtrable des reservations, avec les infos utiles de l'evenement (populate).
   */
  async findAll(query: QueryReservationsDto) {
    const filter: Record<string, any> = {};
    if (query.eventId) filter.event = query.eventId;
    if (query.status) filter.status = query.status;

    return this.reservationModel
      .find(filter)
      .populate('event', 'title category location startDate')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<ReservationDocument> {
    const reservation = await this.reservationModel
      .findById(id)
      .populate('event', 'title category location startDate')
      .exec();
    if (!reservation) {
      throw new NotFoundException(`Reservation ${id} introuvable.`);
    }
    return reservation;
  }

  /**
   * Annule une reservation et restitue les places au stock.
   * Protection contre la double annulation : on ne bascule le statut que si
   * la reservation est encore CONFIRMED (findOneAndUpdate conditionnel).
   */
  async cancel(id: string): Promise<ReservationDocument> {
    // 1. Bascule CONFIRMED -> CANCELLED de facon atomique.
    const reservation = await this.reservationModel
      .findOneAndUpdate(
        { _id: id, status: ReservationStatus.CONFIRMED },
        { status: ReservationStatus.CANCELLED },
        { new: true },
      )
      .exec();

    if (!reservation) {
      // Soit elle n'existe pas, soit elle est deja annulee.
      const exists = await this.reservationModel.exists({ _id: id });
      if (!exists) {
        throw new NotFoundException(`Reservation ${id} introuvable.`);
      }
      throw new ConflictException('Cette reservation est deja annulee.');
    }

    // 2. Restitution des places au stock de l'evenement.
    await this.eventModel
      .findOneAndUpdate(
        {
          _id: reservation.event,
          'ticketCategories.name': reservation.ticketCategoryName,
        },
        { $inc: { 'ticketCategories.$.remaining': reservation.quantity } },
      )
      .exec();

    return reservation;
  }
}
