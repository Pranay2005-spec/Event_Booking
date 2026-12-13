import { z } from 'zod';

const codePattern = /^[A-Z0-9_-]+$/;

const eventFields = {
  code: z
    .string()
    .trim()
    .min(2, 'Event code must be at least 2 characters')
    .max(30, 'Event code must be at most 30 characters')
    .transform((value) => value.toUpperCase())
    .refine(
      (value) => codePattern.test(value),
      'Event code may only contain letters, numbers, dashes and underscores',
    ),
  name: z.string().trim().min(3, 'Name must be at least 3 characters').max(150),
  artist: z
    .string()
    .trim()
    .max(120, 'Artist must be at most 120 characters')
    .optional()
    .nullable()
    .transform((value) => value || null),
  venue: z.string().trim().min(2, 'Venue is required').max(150),
  city: z.string().trim().min(2, 'City is required').max(80).optional(),
  category: z.string().trim().min(2, 'Category is required').max(50),
  dateTime: z.coerce.date(),
  ticketPrice: z.coerce
    .number()
    .min(0, 'Ticket price cannot be negative')
    .max(1_000_000),
  seatsAvailable: z.coerce
    .number()
    .int('Seats must be a whole number')
    .min(1, 'At least one seat is required')
    .max(1_000_000),
};

export const createEventSchema = z.object(eventFields);

export const updateEventSchema = z
  .object({
    code: eventFields.code.optional(),
    name: eventFields.name.optional(),
    artist: eventFields.artist,
    venue: eventFields.venue.optional(),
    city: eventFields.city,
    category: eventFields.category.optional(),
    dateTime: eventFields.dateTime.optional(),
    ticketPrice: eventFields.ticketPrice.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const eventIdSchema = z.object({
  id: z.string().uuid('Event id must be a valid UUID'),
});

export const addSeatsSchema = z.object({
  seats: z.coerce
    .number()
    .int('Seats must be a whole number')
    .min(1, 'Add at least one seat')
    .max(1_000_000),
});

export const eventSearchSchema = z
  .object({
    name: z.string().trim().max(150).optional(),
    venue: z.string().trim().max(150).optional(),
    city: z.string().trim().max(80).optional(),
    category: z.string().trim().max(50).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
  })
  .refine(
    (query) => !query.startDate || !query.endDate || query.startDate <= query.endDate,
    { message: 'startDate must be before or equal to endDate', path: ['startDate'] },
  )
  .refine(
    (query) => query.minPrice === undefined || query.maxPrice === undefined || query.minPrice <= query.maxPrice,
    { message: 'minPrice must be less than or equal to maxPrice', path: ['minPrice'] },
  );

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventSearchInput = z.infer<typeof eventSearchSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
