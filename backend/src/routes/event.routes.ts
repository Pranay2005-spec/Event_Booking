import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { eventController } from '../controllers/event.controller';
import { Role } from '../generated/prisma/enums';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';
import { uploadEventImage } from '../middleware/upload';

export const eventRoutes = Router();

eventRoutes.get('/', asyncHandler(eventController.list));
eventRoutes.get('/search', asyncHandler(eventController.search));

eventRoutes.post(
  '/:id/book',
  authenticate,
  asyncHandler(bookingController.create),
);

eventRoutes.post(
  '/',
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(eventController.create),
);

eventRoutes.put(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(eventController.update),
);

eventRoutes.delete(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(eventController.remove),
);

eventRoutes.post(
  '/:id/add-seats',
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(eventController.addSeats),
);

eventRoutes.post(
  '/:id/image',
  authenticate,
  authorize(Role.ADMIN),
  uploadEventImage,
  asyncHandler(eventController.uploadImage),
);

eventRoutes.delete(
  '/:id/image',
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(eventController.removeImage),
);
