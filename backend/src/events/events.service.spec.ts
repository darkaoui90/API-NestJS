import { NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { EventsService } from './events.service';
import { Event } from './schemas/event.schema';

/**
 * Tests unitaires du EventsService avec un model Mongoose MOCKE.
 * On ne touche pas a une vraie base de donnees.
 */
describe('EventsService', () => {
  let service: EventsService;
  let model: any;

  // Faux "model" Mongoose. new this.eventModel(dto) renvoie un objet avec save().
  const createMockModel = () => {
    const mock: any = jest.fn().mockImplementation((doc) => ({
      ...doc,
      save: jest.fn().mockResolvedValue({ _id: 'abc', ...doc }),
    }));
    mock.find = jest.fn();
    mock.findById = jest.fn();
    mock.countDocuments = jest.fn();
    return mock;
  };

  beforeEach(async () => {
    model = createMockModel();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: getModelToken(Event.name), useValue: model },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });

  it('cree un evenement avec remaining = capacity', async () => {
    const dto: any = {
      title: 'Test',
      category: 'concert',
      location: 'Casa',
      startDate: '2026-06-01T20:00:00.000Z',
      endDate: '2026-06-01T23:00:00.000Z',
      ticketCategories: [{ name: 'VIP', price: 100, capacity: 10 }],
    };

    const result: any = await service.create(dto);

    expect(model).toHaveBeenCalledTimes(1);
    const passedDoc = model.mock.calls[0][0];
    expect(passedDoc.ticketCategories[0].remaining).toBe(10);
    expect(result.ticketCategories[0].remaining).toBe(10);
  });

  it('filtre par categorie et retourne la pagination', async () => {
    const items = [{ _id: '1' }, { _id: '2' }];
    model.find.mockReturnValue({
      sort: () => ({
        skip: () => ({
          limit: () => ({ exec: () => Promise.resolve(items) }),
        }),
      }),
    });
    model.countDocuments.mockReturnValue({ exec: () => Promise.resolve(2) });

    const result = await service.findAll({
      category: 'concert',
      page: 1,
      limit: 10,
    });

    expect(model.find).toHaveBeenCalledWith({ category: 'concert' });
    expect(result.data).toEqual(items);
    expect(result.meta.total).toBe(2);
    expect(result.meta.totalPages).toBe(1);
  });

  it('leve NotFoundException quand l evenement est introuvable', async () => {
    model.findById.mockReturnValue({ exec: () => Promise.resolve(null) });

    await expect(service.findOne('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });
});
