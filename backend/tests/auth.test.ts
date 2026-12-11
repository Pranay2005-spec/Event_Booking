import bcrypt from 'bcryptjs';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { prisma } from '../src/config/database';
import { createTestUser, TEST_PASSWORD } from './helpers';

const api = request(app);

describe('Authentication', () => {
  const registration = {
    name: 'Aarav Sharma',
    email: 'Aarav@Example.com',
    password: TEST_PASSWORD,
  };

  it('registers a user, returns a token and never exposes the password hash', async () => {
    const response = await api.post('/api/auth/register').send(registration);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toEqual(expect.any(String));
    expect(response.body.data.user).toMatchObject({
      name: registration.name,
      email: 'aarav@example.com',
      role: 'USER',
    });
    expect(response.body.data.user).not.toHaveProperty('passwordHash');

    const stored = await prisma.user.findUnique({
      where: { email: 'aarav@example.com' },
    });
    expect(stored).not.toBeNull();
    expect(stored!.passwordHash).not.toBe(registration.password);
    expect(await bcrypt.compare(registration.password, stored!.passwordHash)).toBe(
      true,
    );
  });

  it('rejects duplicate registration regardless of email casing', async () => {
    await api.post('/api/auth/register').send(registration);
    const response = await api.post('/api/auth/register').send({
      ...registration,
      email: 'AARAV@EXAMPLE.COM',
    });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({
      success: false,
      message: 'An account with this email already exists',
    });
    expect(await prisma.user.count()).toBe(1);
  });

  it('validates registration fields with useful errors', async () => {
    const response = await api.post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    });

    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'name' }),
        expect.objectContaining({ field: 'email' }),
        expect.objectContaining({ field: 'password' }),
      ]),
    );
  });

  it('logs in with valid credentials', async () => {
    await api.post('/api/auth/register').send(registration);
    const response = await api
      .post('/api/auth/login')
      .send({ email: 'aarav@example.com', password: TEST_PASSWORD });

    expect(response.status).toBe(200);
    expect(response.body.data.token).toEqual(expect.any(String));
    expect(response.body.data.user.email).toBe('aarav@example.com');
    expect(response.body.data.user).not.toHaveProperty('passwordHash');
  });

  it('uses the same error for a wrong password and an unknown email', async () => {
    const user = await createTestUser();

    const wrongPassword = await api
      .post('/api/auth/login')
      .send({ email: user.email, password: 'WrongPassword123' });
    const unknownEmail = await api
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: TEST_PASSWORD });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe('Invalid email or password');
    expect(unknownEmail.body.message).toBe('Invalid email or password');
  });

  it('rejects missing, malformed and tampered tokens on protected routes', async () => {
    const user = await createTestUser();

    const missing = await api.post('/api/events').send({});
    const malformed = await api
      .post('/api/events')
      .set('Authorization', 'Token abc')
      .send({});
    const tampered = await api
      .post('/api/events')
      .set('Authorization', `Bearer ${user.token.slice(0, -2)}xx`)
      .send({});

    expect(missing.status).toBe(401);
    expect(malformed.status).toBe(401);
    expect(tampered.status).toBe(401);
  });
});
