import { prisma } from '../config/database';
import { BookingStatus } from '../generated/prisma/client';
import { ApiError } from '../middleware/errorHandler';
import { bookingModel } from '../models/booking.model';
import { eventModel } from '../models/event.model';
import { toBookingResponse } from '../models/serializers';

export const bookingService = {
  async create(userId: string, eventId: string, tickets: number) {
    const booking = await prisma.$transaction(
      async (tx) => {
        const event = await eventModel.findById(eventId, tx);

        if (!event) {
          throw ApiError.notFound('Event not found');
        }

        if (event.dateTime <= new Date()) {
          throw ApiError.conflict('Tickets are no longer available for this event');
        }

        if (event.seatsAvailable < tickets) {
          throw ApiError.conflict(
            `Only ${event.seatsAvailable} ticket(s) remain for this event`,
          );
        }

        const reserved = await eventModel.decrementSeats(eventId, tickets, tx);

        if (reserved.count === 0) {
          throw ApiError.conflict(
            'Those tickets were just taken. Please choose fewer tickets.',
          );
        }

        return bookingModel.create(
          {
            userId,
            eventId,
            tickets,
            totalPrice: event.ticketPrice.mul(tickets),
          },
          tx,
        );
      },
      { timeout: 10_000 },
    );

    return toBookingResponse(booking);
  },

  async listMine(userId: string) {
    const bookings = await bookingModel.listForUser(userId);
    return bookings.map(toBookingResponse);
  },

  async cancel(id: string, userId: string) {
    const booking = await bookingModel.findWithEvent(id);

    if (!booking) {
      throw ApiError.notFound('Booking not found');
    }

    if (booking.userId !== userId) {
      throw ApiError.forbidden('You can only cancel your own bookings');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw ApiError.conflict('This booking is already cancelled');
    }

    if (booking.event.dateTime <= new Date()) {
      throw ApiError.conflict(
        'This event has already started and cannot be cancelled',
      );
    }

    const cancelled = await prisma.$transaction(async (tx) => {
      const updated = await bookingModel.cancelIfConfirmed(id, tx);

      if (updated.count === 0) {
        throw ApiError.conflict('This booking is already cancelled');
      }

      await eventModel.restoreSeats(booking.eventId, booking.tickets, tx);
      return bookingModel.findWithEventOrThrow(id, tx);
    });

    return toBookingResponse(cancelled);
  },
};
