import { prisma } from '../config/database';
import { Prisma } from '../generated/prisma/client';

type DbClient = Prisma.TransactionClient;

export const eventModel = {
  listUpcoming(db: DbClient = prisma) {
    return db.event.findMany({
      where: { dateTime: { gte: new Date() } },
      orderBy: { dateTime: 'asc' },
    });
  },

  search(where: Prisma.EventWhereInput, db: DbClient = prisma) {
    return db.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });
  },

  findById(id: string, db: DbClient = prisma) {
    return db.event.findUnique({ where: { id } });
  },

  findByCode(code: string, db: DbClient = prisma) {
    return db.event.findUnique({ where: { code } });
  },

  create(data: Prisma.EventUncheckedCreateInput, db: DbClient = prisma) {
    return db.event.create({ data });
  },

  update(
    id: string,
    data: Prisma.EventUncheckedUpdateInput,
    db: DbClient = prisma,
  ) {
    return db.event.update({ where: { id }, data });
  },

  remove(id: string, db: DbClient = prisma) {
    return db.event.delete({ where: { id } });
  },

  addSeats(id: string, seats: number, db: DbClient = prisma) {
    return db.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  },

  decrementSeats(id: string, tickets: number, db: DbClient = prisma) {
    return db.event.updateMany({
      where: { id, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
    });
  },

  restoreSeats(id: string, tickets: number, db: DbClient = prisma) {
    return db.event.update({
      where: { id },
      data: { seatsAvailable: { increment: tickets } },
    });
  },
};
