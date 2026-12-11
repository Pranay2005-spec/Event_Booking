import { Router } from 'express';
import { authRoutes } from './auth.routes';
import { bookingRoutes } from './booking.routes';
import { eventRoutes } from './event.routes';

export const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/events', eventRoutes);
routes.use('/bookings', bookingRoutes);
