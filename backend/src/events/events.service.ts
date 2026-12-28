import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { CreateEventDto } from './dto/create-event.dto';
import { QueryEventsDto } from './dto/query-events.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { Event, EventDocument } from './schemas/event.schema';

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(Event.name) private readonly eventModel: Model<EventDocument>,
  ) {}

  /**
   * Cree un evenement. Le stock restant (remaining) de chaque categorie
   * de billet est initialise a sa capacite totale.
   */
  async create(dto: CreateEventDto): Promise<EventDocument> {
    const ticketCategories = dto.ticketCategories.map((tc) => ({
      name: tc.name,
      price: tc.price,
      capacity: tc.capacity,
      remaining: tc.capacity,
    }));

    const created = new this.eventModel({ ...dto, ticketCategories });
    return created.save();
  }

  /**
   * Liste paginee avec filtres : categorie, recherche texte, periode.
   */
  async findAll(query: QueryEventsDto) {
    const { category, search, from, to, page = 1, limit = 10 } = query;

    const filter: FilterQuery<EventDocument> = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      // recherche "contient" insensible a la casse sur le titre
      filter.title = { $regex: search, $options: 'i' };
    }

    if (from || to) {
      filter.startDate = {};
      if (from) filter.startDate.$gte = new Date(from);
      if (to) filter.startDate.$lte = new Date(to);
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.eventModel
        .find(filter)
        .sort({ startDate: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.eventModel.countDocuments(filter).exec(),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Retourne un evenement par son id, ou 404 s'il n'existe pas.
   */
  async findOne(id: string): Promise<EventDocument> {
    const event = await this.eventModel.findById(id).exec();
    if (!event) {
      throw new NotFoundException(`Evenement ${id} introuvable.`);
    }
    return event;
  }

  /**
   * Mise a jour partielle. Si "ticketCategories" est fourni, on reinitialise
   * remaining = capacity (simplification pour ce premier brief).
   */
  async update(id: string, dto: UpdateEventDto): Promise<EventDocument> {
    const update: any = { ...dto };

    if (dto.ticketCategories) {
      update.ticketCategories = dto.ticketCategories.map((tc) => ({
        name: tc.name,
        price: tc.price,
        capacity: tc.capacity,
        remaining: tc.capacity,
      }));
    }

    const event = await this.eventModel
      .findByIdAndUpdate(id, update, { new: true })
      .exec();

    if (!event) {
      throw new NotFoundException(`Evenement ${id} introuvable.`);
    }
    return event;
  }

  /**
   * Statistiques d'un evenement, calculees a partir du stock courant.
   * sold = capacity - remaining ; revenue = sold * price (par categorie).
   */
  async getStats(id: string) {
    const event = await this.findOne(id);

    const categories = event.ticketCategories.map((tc) => {
      const sold = tc.capacity - tc.remaining;
      return {
        name: tc.name,
        price: tc.price,
        capacity: tc.capacity,
        remaining: tc.remaining,
        sold,
        revenue: sold * tc.price,
      };
    });

    const totals = categories.reduce(
      (acc, c) => {
        acc.capacity += c.capacity;
        acc.remaining += c.remaining;
        acc.sold += c.sold;
        acc.revenue += c.revenue;
        return acc;
      },
      { capacity: 0, remaining: 0, sold: 0, revenue: 0 },
    );

    return {
      eventId: event._id,
      title: event.title,
      categories,
      totals: {
        ...totals,
        // taux d'occupation en % (evite la division par zero)
        occupancyRate:
          totals.capacity === 0
            ? 0
            : Math.round((totals.sold / totals.capacity) * 10000) / 100,
      },
    };
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.eventModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Evenement ${id} introuvable.`);
    }
    return { deleted: true };
  }
}
