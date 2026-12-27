/**
 * Script de seed IDEMPOTENT.
 * On peut le relancer autant de fois qu'on veut : il ne cree pas de doublons
 * car on utilise "updateOne(..., { upsert: true })" avec une cle unique (le titre).
 *
 * Lancement : npm run seed
 */
import 'reflect-metadata';
import * as mongoose from 'mongoose';
import { EventSchema } from '../events/schemas/event.schema';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/billetterie';

const withRemaining = (categories: any[]) =>
  categories.map((c) => ({ ...c, remaining: c.capacity }));

const EVENTS = [
  {
    title: 'Concert de jazz au Megarama',
    description: 'Une soiree jazz avec des artistes internationaux.',
    category: 'concert',
    location: 'Casablanca',
    startDate: new Date('2026-06-01T20:00:00.000Z'),
    endDate: new Date('2026-06-01T23:00:00.000Z'),
    ticketCategories: withRemaining([
      { name: 'Standard', price: 150, capacity: 200 },
      { name: 'VIP', price: 400, capacity: 50 },
    ]),
  },
  {
    title: 'Match de football - Derby',
    description: 'Le grand derby de la ville.',
    category: 'sport',
    location: 'Rabat',
    startDate: new Date('2026-07-15T18:00:00.000Z'),
    endDate: new Date('2026-07-15T20:00:00.000Z'),
    ticketCategories: withRemaining([
      { name: 'Tribune', price: 80, capacity: 1000 },
      { name: 'Pelouse', price: 40, capacity: 3000 },
    ]),
  },
  {
    title: 'Piece de theatre - Moliere',
    description: 'Une comedie classique revisitee.',
    category: 'theatre',
    location: 'Marrakech',
    startDate: new Date('2026-08-10T19:30:00.000Z'),
    endDate: new Date('2026-08-10T21:30:00.000Z'),
    ticketCategories: withRemaining([
      { name: 'Orchestre', price: 120, capacity: 150 },
      { name: 'Balcon', price: 70, capacity: 100 },
    ]),
  },
];

async function run() {
  await mongoose.connect(MONGODB_URI);
  const EventModel = mongoose.model('Event', EventSchema);

  for (const event of EVENTS) {
    // upsert sur le titre -> idempotent (pas de doublon).
    await EventModel.updateOne(
      { title: event.title },
      { $set: event },
      { upsert: true },
    );
    // eslint-disable-next-line no-console
    console.log(`Seed OK : ${event.title}`);
  }

  const count = await EventModel.countDocuments();
  // eslint-disable-next-line no-console
  console.log(`Total evenements en base : ${count}`);

  await mongoose.disconnect();
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Erreur de seed :', err);
    process.exit(1);
  });
