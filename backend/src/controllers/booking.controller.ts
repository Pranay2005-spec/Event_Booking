import { Request, Response } from 'express';
import { bookingService } from '../services/booking.service';
import { bookingIdSchema, createBookingSchema } from './booking.schema';
import { eventIdSchema } from './event.schema';
import { sendSuccess } from './response';

export const bookingController = {
  async create(req: Request, res: Response) {
    const { id: eventId } = eventIdSchema.parse(req.params);
    const { tickets } = createBookingSchema.parse(req.body);
    const booking = await bookingService.create(req.user!.id, eventId, tickets);
    return sendSuccess(res, booking, 201);
  },

  async listMine(req: Request, res: Response) {
    const bookings = await bookingService.listMine(req.user!.id);
    return sendSuccess(res, bookings);
  },

  async cancel(req: Request, res: Response) {
    const { id } = bookingIdSchema.parse(req.params);
    const booking = await bookingService.cancel(id, req.user!.id);
    return sendSuccess(res, booking);
  },
};
