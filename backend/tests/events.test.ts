import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { prisma } from '../src/config/database';
import { Role } from '../src/generated/prisma/enums';
import {
  createTestEvent,
  createTestUser,
  futureEventInput,
} from './helpers';

const api = request(app);

describe('Events', () => {
  it('lists all upcoming events publicly in date order', async () => {
    const later = await createTestEvent({
      name: 'Later Event',
      dateTime: new Date(Date.now() + 20 * 86_400_000),
    });
    const sooner = await createTestEvent({
      name: 'Sooner Event',
      dateTime: new Date(Date.now() + 2 * 86_400_000),
    });
    await createTestEvent({
      name: 'Past Event',
      dateTime: new Date(Date.now() - 86_400_000),
    });

    const response = await api.get('/api/events');

    expect(response.status).toBe(200);
    expect(response.body.data.map((event: { id: string }) => event.id)).toEqual([
      sooner.id,
      later.id,
    ]);
    expect(typeof response.body.data[0].ticketPrice).toBe('number');
  });

  it('searches events by name, venue and category', async () => {
    await createTestEvent({
      name: 'React Summit',
      venue: 'Grand Hall',
      category: 'Technology',
    });
    await createTestEvent({
      name: 'Jazz Evening',
      venue: 'Blue Note',
      category: 'Concert',
    });

    const byName = await api.get('/api/events/search?name=react');
    const byVenue = await api.get('/api/events/search?venue=blue');
    const byCategory = await api.get('/api/events/search?category=concer');

    expect(byName.status).toBe(200);
    expect(byName.body.data.map((event: { name: string }) => event.name)).toEqual([
      'React Summit',
    ]);
    expect(byVenue.body.data[0].name).toBe('Jazz Evening');
    expect(byCategory.body.data[0].name).toBe('Jazz Evening');
  });

  it('searches events by city', async () => {
    await createTestEvent({ name: 'Mumbai City Show', city: 'Mumbai' });
    await createTestEvent({ name: 'Delhi City Show', city: 'Delhi' });

    const response = await api.get('/api/events/search?city=delhi');

    expect(response.status).toBe(200);
    expect(response.body.data.map((event: { name: string }) => event.name)).toEqual([
      'Delhi City Show',
    ]);
  });

  it('searches events by date range and price range', async () => {
    await createTestEvent({
      name: 'Early Cheap Event',
      dateTime: new Date(Date.now() + 5 * 86_400_000),
      ticketPrice: 300,
    });
    await createTestEvent({
      name: 'Late Premium Event',
      dateTime: new Date(Date.now() + 25 * 86_400_000),
      ticketPrice: 2500,
    });

    const byDate = await api.get(
      `/api/events/search?startDate=${encodeURIComponent(
        new Date(Date.now() + 10 * 86_400_000).toISOString(),
      )}`,
    );
    const byPrice = await api.get('/api/events/search?minPrice=1000&maxPrice=3000');

    expect(byDate.status).toBe(200);
    expect(byDate.body.data.map((event: { name: string }) => event.name)).toEqual([
      'Late Premium Event',
    ]);
    expect(byPrice.body.data.map((event: { name: string }) => event.name)).toEqual([
      'Late Premium Event',
    ]);
  });

  it('does not include past events in search results', async () => {
    await createTestEvent({
      name: 'Past Search Event',
      dateTime: new Date(Date.now() - 86_400_000),
    });

    const response = await api.get('/api/events/search?name=search');

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);
  });

  it('rejects invalid search ranges', async () => {
    const response = await api.get(
      '/api/events/search?minPrice=500&maxPrice=100',
    );

    expect(response.status).toBe(422);
  });

  it('allows admins to create an event with a normalized code', async () => {
    const admin = await createTestUser(Role.ADMIN);

    const response = await api
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(
        futureEventInput({
          code: '  conf-2026  ',
          name: 'Future Conference',
        }),
      );

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      code: 'CONF-2026',
      name: 'Future Conference',
      venue: 'Convention Hall',
      ticketPrice: 1250,
      seatsAvailable: 100,
    });
  });

  it('allows only authenticated admins to create events', async () => {
    const user = await createTestUser(Role.USER);

    const forbidden = await api
      .post('/api/events')
      .set('Authorization', `Bearer ${user.token}`)
      .send(futureEventInput());
    const anonymous = await api.post('/api/events').send(futureEventInput());

    expect(forbidden.status).toBe(403);
    expect(anonymous.status).toBe(401);
  });

  it('rejects duplicate event codes with a clear error', async () => {
    const admin = await createTestUser(Role.ADMIN);
    await api
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(futureEventInput({ code: 'TECH-2026' }))
      .expect(201);

    const duplicate = await api
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(futureEventInput({ code: 'tech-2026' }));

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.message).toMatch(/code/i);
  });

  it('validates event fields and rejects past events', async () => {
    const admin = await createTestUser(Role.ADMIN);

    const invalid = await api
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ code: '!', seatsAvailable: 0, ticketPrice: -1 });
    const past = await api
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(
        futureEventInput({
          dateTime: new Date(Date.now() - 86_400_000).toISOString(),
        }),
      );

    expect(invalid.status).toBe(422);
    expect(past.status).toBe(400);
    expect(past.body.message).toMatch(/future/i);
  });

  it('allows admins to update event details', async () => {
    const admin = await createTestUser(Role.ADMIN);
    const event = await createTestEvent({ name: 'Original Name' });

    const response = await api
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        name: 'Updated Name',
        venue: 'Updated Venue',
        ticketPrice: 999,
      });

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      name: 'Updated Name',
      venue: 'Updated Venue',
      ticketPrice: 999,
      seatsAvailable: event.seatsAvailable,
    });

    const forbidden = await api
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${(await createTestUser()).token}`)
      .send({ name: 'Nope' });

    expect(forbidden.status).toBe(403);
  });

  it('rejects updating an event to an existing code', async () => {
    const admin = await createTestUser(Role.ADMIN);
    await createTestEvent({ code: 'EXISTING-CODE' });
    const event = await createTestEvent({ code: 'OTHER-CODE' });

    const response = await api
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ code: 'existing-code' });

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/code/i);
  });

  it('allows admins to add seats to an event', async () => {
    const admin = await createTestUser(Role.ADMIN);
    const event = await createTestEvent({ seatsAvailable: 50 });

    const response = await api
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ seats: 25 });

    expect(response.status).toBe(200);
    expect(response.body.data.seatsAvailable).toBe(75);

    const stored = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(stored.seatsAvailable).toBe(75);
  });

  it('validates added seats and protects the endpoint', async () => {
    const admin = await createTestUser(Role.ADMIN);
    const user = await createTestUser();
    const event = await createTestEvent();

    const invalid = await api
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ seats: 0 });
    const forbidden = await api
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ seats: 10 });

    expect(invalid.status).toBe(422);
    expect(forbidden.status).toBe(403);
  });

  it('allows admins to delete events and returns 404 for unknown ids', async () => {
    const admin = await createTestUser(Role.ADMIN);
    const event = await createTestEvent();

    const deleted = await api
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    const missing = await api
      .delete('/api/events/11111111-1111-4111-8111-111111111111')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(deleted.status).toBe(200);
    expect(missing.status).toBe(404);
    expect(await prisma.event.count()).toBe(0);
  });
});
