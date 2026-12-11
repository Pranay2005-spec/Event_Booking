import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';

const api = request(app);

describe('Application middleware', () => {
  it('applies security headers and hides the Express signature', async () => {
    const response = await api.get('/api/not-found');

    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('returns a consistent JSON 404 for unknown routes', async () => {
    const response = await api.get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ success: false });
    expect(response.body.message).toContain('was not found');
  });
});
