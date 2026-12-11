import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/config/database';

const ADMIN_ID = '00000000-0000-4000-8000-000000000001';
const USER_ID = '00000000-0000-4000-8000-000000000002';

const daysFromNow = (days: number, hour = 19): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const events = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    code: 'NEON-2026',
    name: 'Neon Nights: Electronic Music Festival',
    category: 'Concert',
    venue: 'Skyline Amphitheatre',
    dateTime: daysFromNow(14, 18),
    ticketPrice: 1499,
    seatsAvailable: 500,
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    code: 'LAUGH-2026',
    name: 'The Standup Collective Live',
    category: 'Theatre',
    venue: 'The Laugh Factory',
    dateTime: daysFromNow(9, 20),
    ticketPrice: 799,
    seatsAvailable: 180,
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    code: 'FUTURESTACK-2026',
    name: 'FutureStack Developer Conference',
    category: 'Conference',
    venue: 'Hyderabad Convention Centre',
    dateTime: daysFromNow(30, 9),
    ticketPrice: 2499,
    seatsAvailable: 300,
  },
  {
    id: '10000000-0000-4000-8000-000000000004',
    code: 'RANGOLI-2026',
    name: 'Rangoli: A Celebration of Indian Dance',
    category: 'Theatre',
    venue: 'Kamani Auditorium',
    dateTime: daysFromNow(21, 18),
    ticketPrice: 999,
    seatsAvailable: 240,
  },
  {
    id: '10000000-0000-4000-8000-000000000005',
    code: 'COURTSIDE-2026',
    name: 'Courtside: Mumbai vs Bengaluru',
    category: 'Sports',
    venue: 'NSCI Dome',
    dateTime: daysFromNow(7, 19),
    ticketPrice: 1299,
    seatsAvailable: 800,
  },
  {
    id: '10000000-0000-4000-8000-000000000006',
    code: 'NIGHTBAZAAR-2026',
    name: 'Midnight Food Bazaar',
    category: 'Food',
    venue: 'Riverfront Gardens',
    dateTime: daysFromNow(17, 17),
    ticketPrice: 499,
    seatsAvailable: 600,
  },
];

const main = async () => {
  const passwordRounds = 10;
  const adminHash = await bcrypt.hash('Admin@123', passwordRounds);
  const userHash = await bcrypt.hash('User@123', passwordRounds);

  await prisma.user.upsert({
    where: { email: 'admin@eventhub.dev' },
    update: { name: 'EventHub Admin', passwordHash: adminHash, role: 'ADMIN' },
    create: {
      id: ADMIN_ID,
      name: 'EventHub Admin',
      email: 'admin@eventhub.dev',
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@eventhub.dev' },
    update: { name: 'Demo User', passwordHash: userHash, role: 'USER' },
    create: {
      id: USER_ID,
      name: 'Demo User',
      email: 'user@eventhub.dev',
      passwordHash: userHash,
      role: 'USER',
    },
  });

  for (const event of events) {
    await prisma.event.upsert({
      where: { code: event.code },
      update: {
        name: event.name,
        category: event.category,
        venue: event.venue,
        dateTime: event.dateTime,
        ticketPrice: event.ticketPrice,
      },
      create: event,
    });
  }

  console.log('Seed complete.');
  console.log('Admin: admin@eventhub.dev / Admin@123');
  console.log('User:  user@eventhub.dev / User@123');
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
