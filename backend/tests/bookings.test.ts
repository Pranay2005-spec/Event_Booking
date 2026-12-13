import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { prisma } from '../src/config/database';
import { Role } from '../src/generated/prisma/enums';
import { createTestEvent, createTestUser } from './helpers';

const api = request(app);

describe('Ticket bookings', () => {
  it('books tickets and decrements available seats atomically', async () => {
    const user = await createTestUser();
    const event = await createTestEvent({
      seatsAvailable: 20,
      ticketPrice: 750,
    });

    const response = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      tickets: 3,
      totalPrice: 2250,
      status: 'CONFIRMED',
    });
    expect(response.body.data.bookedAt).toEqual(expect.any(String));
    expect(response.body.data.event.seatsAvailable).toBe(17);

    const storedEvent = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(storedEvent.seatsAvailable).toBe(17);
  });

  it('lets an admin book tickets for themselves', async () => {
    const admin = await createTestUser(Role.ADMIN);
    const event = await createTestEvent({ seatsAvailable: 5, ticketPrice: 400 });

    const response = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      tickets: 1,
      totalPrice: 400,
      status: 'CONFIRMED',
      userId: admin.id,
    });
    expect(response.body.data.event.seatsAvailable).toBe(4);

    const mine = await api
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(mine.status).toBe(200);
    expect(mine.body.data).toHaveLength(1);
  });

  it('stores the price at booking time', async () => {
    const user = await createTestUser();
    const event = await createTestEvent({ ticketPrice: 500 });

    const created = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 2 })
      .expect(201);

    await prisma.event.update({
      where: { id: event.id },
      data: { ticketPrice: 900 },
    });

    expect(created.body.data.totalPrice).toBe(1000);
    const booking = await prisma.booking.findUniqueOrThrow({
      where: { id: created.body.data.id },
    });
    expect(booking.totalPrice.toNumber()).toBe(1000);
  });

  it('requires authentication and validates ticket counts without changing seats', async () => {
    const user = await createTestUser();
    const event = await createTestEvent({ seatsAvailable: 10 });

    const anonymous = await api
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 1 });
    const zero = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 0 });
    const decimal = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 1.5 });
    const missing = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ quantity: 2 });

    expect(anonymous.status).toBe(401);
    expect(zero.status).toBe(422);
    expect(decimal.status).toBe(422);
    expect(missing.status).toBe(422);

    const stored = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(stored.seatsAvailable).toBe(10);
  });

  it('does not overbook when ticket count exceeds availability', async () => {
    const user = await createTestUser();
    const event = await createTestEvent({ seatsAvailable: 2 });

    const response = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/only 2 ticket/i);
    expect(await prisma.booking.count()).toBe(0);

    const stored = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(stored.seatsAvailable).toBe(2);
  });

  it('prevents booking an event that has started', async () => {
    const user = await createTestUser();
    const event = await createTestEvent({
      dateTime: new Date(Date.now() - 3_600_000),
    });

    const response = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/no longer available/i);
  });

  it('handles simultaneous bookings without exceeding capacity', async () => {
    const user = await createTestUser();
    const event = await createTestEvent({ seatsAvailable: 5 });

    const responses = await Promise.all(
      Array.from({ length: 8 }, () =>
        api
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${user.token}`)
          .send({ tickets: 1 }),
      ),
    );

    const successes = responses.filter((response) => response.status === 201);
    const conflicts = responses.filter((response) => response.status === 409);
    const stored = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });

    expect(successes).toHaveLength(5);
    expect(conflicts).toHaveLength(3);
    expect(stored.seatsAvailable).toBe(0);
    expect(await prisma.booking.count()).toBe(5);
  });

  it('lists only the logged-in user’s bookings', async () => {
    const user = await createTestUser();
    const other = await createTestUser();
    const first = await createTestEvent({ seatsAvailable: 10 });
    const second = await createTestEvent({ seatsAvailable: 10 });

    await api
      .post(`/api/events/${first.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 1 })
      .expect(201);
    await api
      .post(`/api/events/${second.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 2 })
      .expect(201);
    await api
      .post(`/api/events/${first.id}/book`)
      .set('Authorization', `Bearer ${other.token}`)
      .send({ tickets: 1 })
      .expect(201);

    const response = await api
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0].event).toBeDefined();
    expect(
      response.body.data.every(
        (booking: { user?: unknown }) => booking.user === undefined,
      ),
    ).toBe(true);
  });

  it('cancels a booking, restores seats and prevents double cancellation', async () => {
    const user = await createTestUser();
    const event = await createTestEvent({ seatsAvailable: 10 });

    const created = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 4 })
      .expect(201);

    const cancelled = await api
      .post(`/api/bookings/${created.body.data.id}/cancel`)
      .set('Authorization', `Bearer ${user.token}`);
    const again = await api
      .post(`/api/bookings/${created.body.data.id}/cancel`)
      .set('Authorization', `Bearer ${user.token}`);

    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.status).toBe('CANCELLED');
    expect(cancelled.body.data.cancelledAt).toEqual(expect.any(String));
    expect(again.status).toBe(409);

    const stored = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(stored.seatsAvailable).toBe(10);
  });

  it('only permits the booking owner to cancel, including against admins', async () => {
    const owner = await createTestUser();
    const stranger = await createTestUser();
    const admin = await createTestUser(Role.ADMIN);
    const event = await createTestEvent();

    const created = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ tickets: 1 })
      .expect(201);

    const strangerCancel = await api
      .post(`/api/bookings/${created.body.data.id}/cancel`)
      .set('Authorization', `Bearer ${stranger.token}`);
    const adminCancel = await api
      .post(`/api/bookings/${created.body.data.id}/cancel`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(strangerCancel.status).toBe(403);
    expect(adminCancel.status).toBe(403);
  });

  it('does not permit cancellation after the event has started', async () => {
    const user = await createTestUser();
    const event = await createTestEvent({
      dateTime: new Date(Date.now() + 3_600_000),
    });

    const created = await api
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 1 })
      .expect(201);

    await prisma.event.update({
      where: { id: event.id },
      data: { dateTime: new Date(Date.now() - 3_600_000) },
    });

    const response = await api
      .post(`/api/bookings/${created.body.data.id}/cancel`)
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/already started/i);
  });

  it('returns 404 when cancelling an unknown booking', async () => {
    const user = await createTestUser();

    const response = await api
      .post('/api/bookings/11111111-1111-4111-8111-111111111111/cancel')
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(404);
  });
});
