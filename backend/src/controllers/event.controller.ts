import { Request, Response } from 'express';
import { eventService } from '../services/event.service';
import { ApiError } from '../middleware/errorHandler';
import { removeUploadedFile, uploadedFileUrl } from '../middleware/upload';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdSchema,
  eventSearchSchema,
  updateEventSchema,
} from './event.schema';
import { sendSuccess } from './response';

export const eventController = {
  async list(_req: Request, res: Response) {
    const events = await eventService.list();
    return sendSuccess(res, events);
  },

  async search(req: Request, res: Response) {
    const query = eventSearchSchema.parse(req.query);
    const events = await eventService.search(query);
    return sendSuccess(res, events);
  },

  async create(req: Request, res: Response) {
    const input = createEventSchema.parse(req.body);
    const event = await eventService.create(input);
    return sendSuccess(res, event, 201);
  },

  async update(req: Request, res: Response) {
    const { id } = eventIdSchema.parse(req.params);
    const input = updateEventSchema.parse(req.body);
    const event = await eventService.update(id, input);
    return sendSuccess(res, event);
  },

  async remove(req: Request, res: Response) {
    const { id } = eventIdSchema.parse(req.params);
    const deleted = await eventService.remove(id);
    await removeUploadedFile(deleted.imageUrl);
    return sendSuccess(res, { message: 'Event deleted successfully' });
  },

  async uploadImage(req: Request, res: Response) {
    const { id } = eventIdSchema.parse(req.params);

    if (!req.file) {
      throw ApiError.badRequest('Attach an image file using the "image" field');
    }

    try {
      const { event, previousImageUrl } = await eventService.setImage(
        id,
        uploadedFileUrl(req.file.filename),
      );

      if (previousImageUrl !== event.imageUrl) {
        await removeUploadedFile(previousImageUrl);
      }

      return sendSuccess(res, event);
    } catch (error) {
      // Never leave an orphaned upload behind when the event cannot be updated.
      await removeUploadedFile(uploadedFileUrl(req.file.filename));
      throw error;
    }
  },

  async removeImage(req: Request, res: Response) {
    const { id } = eventIdSchema.parse(req.params);
    const { event, previousImageUrl } = await eventService.setImage(id, null);
    await removeUploadedFile(previousImageUrl);
    return sendSuccess(res, event);
  },

  async addSeats(req: Request, res: Response) {
    const { id } = eventIdSchema.parse(req.params);
    const input = addSeatsSchema.parse(req.body);
    const event = await eventService.addSeats(id, input);
    return sendSuccess(res, event);
  },
};
