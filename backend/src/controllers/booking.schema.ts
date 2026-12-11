import { z } from 'zod';

export const createBookingSchema = z.object({
  tickets: z.coerce
    .number()
    .int('Tickets must be a whole number')
    .min(1, 'Book at least one ticket'),
});

export const bookingIdSchema = z.object({
  id: z.string().uuid('Booking id must be a valid UUID'),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
