import { ConflictException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Event } from '../events/schemas/event.schema';
import { ReservationsService } from './reservations.service';
import { Reservation } from './schemas/reservation.schema';

/**
 * Tests unitaires du ReservationsService avec models Mongoose MOCKES.
 * Cas couverts : reservation valide (+ decrementation du stock) et stock insuffisant.
 */
describe('ReservationsService', () => {
  let service: ReservationsService;
  let eventModel: any;
  let reservationModel: any;

  const createReservationModel = () => {
    const mock: any = jest.fn().mockImplementation((doc) => ({
      ...doc,
      save: jest.fn().mockResolvedValue({ _id: 'resa1', ...doc }),
    }));
    return mock;
  };

  const baseEvent = {
    _id: 'event1',
    ticketCategories: [
      { name: 'VIP', price: 100, capacity: 10, remaining: 10 },
    ],
  };

  beforeEach(async () => {
    eventModel = {
      findById: jest.fn(),
      findOneAndUpdate: jest.fn(),
    };
    reservationModel = createReservationModel();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationsService,
        {
          provide: getModelToken(Reservation.name),
          useValue: reservationModel,
        },
        { provide: getModelToken(Event.name), useValue: eventModel },
      ],
    }).compile();

    service = module.get<ReservationsService>(ReservationsService);
  });

  it('cree une reservation valide et decremente le stock de facon atomique', async () => {
    eventModel.findById.mockReturnValue({
      exec: () => Promise.resolve(baseEvent),
    });
    // La decrementation atomique renvoie l'evenement mis a jour (non null) => stock OK.
    eventModel.findOneAndUpdate.mockReturnValue({
      exec: () =>
        Promise.resolve({
          ...baseEvent,
          ticketCategories: [
            { ...baseEvent.ticketCategories[0], remaining: 8 },
          ],
        }),
    });

    const result: any = await service.create({
      eventId: 'event1',
      ticketCategoryName: 'VIP',
      quantity: 2,
      customerName: 'Amine',
      customerEmail: 'amine@example.com',
    });

    // On verifie que la condition atomique "remaining >= quantity" a bien ete utilisee.
    expect(eventModel.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: 'event1',
        'ticketCategories.name': 'VIP',
        'ticketCategories.remaining': { $gte: 2 },
      },
      { $inc: { 'ticketCategories.$.remaining': -2 } },
      { new: true },
    );
    expect(result.totalPrice).toBe(200);
    expect(result.quantity).toBe(2);
  });

  it('refuse la reservation quand le stock est insuffisant (ConflictException)', async () => {
    eventModel.findById.mockReturnValue({
      exec: () => Promise.resolve(baseEvent),
    });
    // findOneAndUpdate renvoie null => la condition remaining >= quantity a echoue.
    eventModel.findOneAndUpdate.mockReturnValue({
      exec: () => Promise.resolve(null),
    });

    await expect(
      service.create({
        eventId: 'event1',
        ticketCategoryName: 'VIP',
        quantity: 999,
        customerName: 'Amine',
        customerEmail: 'amine@example.com',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
