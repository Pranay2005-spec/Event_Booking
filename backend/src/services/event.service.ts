import { Prisma } from '../generated/prisma/client';
import { ApiError } from '../middleware/errorHandler';
import { eventModel } from '../models/event.model';
import { toEventResponse } from '../models/serializers';
import type {
  AddSeatsInput,
  CreateEventInput,
  EventSearchInput,
  UpdateEventInput,
} from '../controllers/event.schema';

const isDuplicateCode = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  (error as { code?: string }).code === 'P2002';

export const eventService = {
  async list() {
    const events = await eventModel.listUpcoming();
    return events.map(toEventResponse);
  },

  async search(query: EventSearchInput) {
    const now = new Date();
    const startDate =
      query.startDate && query.startDate > now ? query.startDate : now;

    const where: Prisma.EventWhereInput = {
      dateTime: {
        gte: startDate,
        ...(query.endDate ? { lte: query.endDate } : {}),
      },
    };

    if (query.name) {
      where.name = { contains: query.name, mode: 'insensitive' };
    }

    if (query.venue) {
      where.venue = { contains: query.venue, mode: 'insensitive' };
    }

    if (query.city) {
      where.city = { contains: query.city, mode: 'insensitive' };
    }

    if (query.category) {
      where.category = { contains: query.category, mode: 'insensitive' };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.ticketPrice = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }

    const events = await eventModel.search(where);
    return events.map(toEventResponse);
  },

  async create(input: CreateEventInput) {
    if (input.dateTime <= new Date()) {
      throw ApiError.badRequest('Event date and time must be in the future');
    }

    const existingCode = await eventModel.findByCode(input.code);
    if (existingCode) {
      throw ApiError.conflict('An event with this code already exists');
    }

    try {
      const event = await eventModel.create(input);
      return toEventResponse(event);
    } catch (error) {
      if (isDuplicateCode(error)) {
        throw ApiError.conflict('An event with this code already exists');
      }
      throw error;
    }
  },

  async update(id: string, input: UpdateEventInput) {
    const event = await eventModel.findById(id);

    if (!event) {
      throw ApiError.notFound('Event not found');
    }

    if (input.code && input.code !== event.code) {
      const existingCode = await eventModel.findByCode(input.code);
      if (existingCode) {
        throw ApiError.conflict('An event with this code already exists');
      }
    }

    try {
      const updated = await eventModel.update(id, input);
      return toEventResponse(updated);
    } catch (error) {
      if (isDuplicateCode(error)) {
        throw ApiError.conflict('An event with this code already exists');
      }
      throw error;
    }
  },

  async remove(id: string) {
    const event = await eventModel.findById(id);
    if (!event) {
      throw ApiError.notFound('Event not found');
    }

    await eventModel.remove(id);
    return event;
  },

  async setImage(id: string, imageUrl: string | null) {
    const event = await eventModel.findById(id);
    if (!event) {
      throw ApiError.notFound('Event not found');
    }

    const updated = await eventModel.update(id, { imageUrl });
    return { event: toEventResponse(updated), previousImageUrl: event.imageUrl };
  },

  async addSeats(id: string, input: AddSeatsInput) {
    const event = await eventModel.findById(id);
    if (!event) {
      throw ApiError.notFound('Event not found');
    }

    const updated = await eventModel.addSeats(id, input.seats);
    return toEventResponse(updated);
  },
};
