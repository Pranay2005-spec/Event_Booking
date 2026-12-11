import { prisma } from '../config/database';
import { Prisma } from '../generated/prisma/client';

export const bookingInclude = {
  event: true,
} satisfies Prisma.BookingInclude;

export type BookingWithEvent = Prisma.BookingGetPayload<{
  include: typeof bookingInclude;
}>;

type DbClient = Prisma.TransactionClient;

export const bookingModel = {
  listForUser(userId: string, db: DbClient = prisma) {
    return db.booking.findMany({
      where: { userId },
      include: bookingInclude,
      orderBy: { bookedAt: 'desc' },
    });
  },

  findWithEvent(id: string, db: DbClient = prisma) {
    return db.booking.findUnique({
      where: { id },
      include: bookingInclude,
    });
  },

  create(data: Prisma.BookingUncheckedCreateInput, db: DbClient = prisma) {
    return db.booking.create({
      data,
      include: bookingInclude,
    });
  },

  cancelIfConfirmed(id: string, db: DbClient = prisma) {
    return db.booking.updateMany({
      where: { id, status: 'CONFIRMED' },
      data: { status: 'CANCELLED', cancelledAt: new Date() },
    });
  },

  findWithEventOrThrow(id: string, db: DbClient = prisma) {
    return db.booking.findUniqueOrThrow({
      where: { id },
      include: bookingInclude,
    });
  },
};
