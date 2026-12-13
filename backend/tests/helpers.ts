import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { prisma } from '../src/config/database';
import { Role } from '../src/generated/prisma/enums';
import { signToken } from '../src/services/token.service';

export const TEST_PASSWORD = 'Password@123';

export interface TestUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  token: string;
}

export const createTestUser = async (
  role: Role = Role.USER,
  overrides: Partial<{ name: string; email: string }> = {},
): Promise<TestUser> => {
  const email =
    overrides.email ?? `${role.toLowerCase()}-${randomUUID()}@example.com`;
  const name = overrides.name ?? `${role === Role.ADMIN ? 'Admin' : 'Test'} User`;
  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 4);

  const user = await prisma.user.create({
    data: { name, email, passwordHash, role },
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: signToken({ sub: user.id, role: user.role }),
  };
};

interface EventOverrides {
  code?: string;
  name?: string;
  venue?: string;
  city?: string;
  category?: string;
  dateTime?: Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}

export const createTestEvent = async (overrides: EventOverrides = {}) => {
  const unique = randomUUID().slice(0, 6).toUpperCase();

  return prisma.event.create({
    data: {
      code: overrides.code ?? `EVT-${unique}`,
      name: overrides.name ?? 'Test Event',
      venue: overrides.venue ?? 'Test Venue',
      city: overrides.city ?? 'Mumbai',
      category: overrides.category ?? 'Technology',
      dateTime: overrides.dateTime ?? new Date(Date.now() + 7 * 86_400_000),
      ticketPrice: overrides.ticketPrice ?? 500,
      seatsAvailable: overrides.seatsAvailable ?? 100,
    },
  });
};

export const futureEventInput = (overrides: Record<string, unknown> = {}) => {
  const unique = randomUUID().slice(0, 6).toUpperCase();

  return {
    code: `CONF-${unique}`,
    name: 'Future Conference 2026',
    artist: 'Future Collective',
    venue: 'Convention Hall',
    city: 'Mumbai',
    category: 'Technology',
    dateTime: new Date(Date.now() + 10 * 86_400_000).toISOString(),
    ticketPrice: 1250,
    seatsAvailable: 100,
    ...overrides,
  };
};
