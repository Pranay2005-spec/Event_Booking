import { execSync } from 'node:child_process';
import dotenv from 'dotenv';

export default function globalSetup() {
  dotenv.config({ path: '.env.test', override: true });
  process.env.NODE_ENV = 'test';

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL for the test database is not configured');
  }

  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: process.env,
  });
}
