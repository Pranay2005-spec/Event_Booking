import type {
  ApiResponse,
  Booking,
  Event,
  EventFilters,
  EventInput,
  EventUpdateInput,
  LoginInput,
  RegisterInput,
  User,
} from '../types';
import { api } from './client';

const unwrap = <T>(response: { data: ApiResponse<T> }) => response.data.data;

export const authApi = {
  async login(input: LoginInput) {
    const response = await api.post<ApiResponse<{ user: User; token: string }>>(
      '/auth/login',
      input,
    );
    return unwrap(response);
  },

  async register(input: RegisterInput) {
    const response = await api.post<ApiResponse<{ user: User; token: string }>>(
      '/auth/register',
      input,
    );
    return unwrap(response);
  },
};

export const eventsApi = {
  async list() {
    const response = await api.get<ApiResponse<Event[]>>('/events');
    return unwrap(response);
  },

  async search(filters: EventFilters) {
    const response = await api.get<ApiResponse<Event[]>>('/events/search', {
      params: filters,
    });
    return unwrap(response);
  },

  async create(input: EventInput) {
    const response = await api.post<ApiResponse<Event>>('/events', input);
    return unwrap(response);
  },

  async update(id: string, input: EventUpdateInput) {
    const response = await api.put<ApiResponse<Event>>(`/events/${id}`, input);
    return unwrap(response);
  },

  async remove(id: string) {
    await api.delete(`/events/${id}`);
  },

  async addSeats(id: string, seats: number) {
    const response = await api.post<ApiResponse<Event>>(
      `/events/${id}/add-seats`,
      { seats },
    );
    return unwrap(response);
  },

  async uploadImage(id: string, file: File) {
    const form = new FormData();
    form.append('image', file);
    const response = await api.post<ApiResponse<Event>>(`/events/${id}/image`, form);
    return unwrap(response);
  },

  async removeImage(id: string) {
    const response = await api.delete<ApiResponse<Event>>(`/events/${id}/image`);
    return unwrap(response);
  },
};

export const bookingsApi = {
  async create(eventId: string, tickets: number) {
    const response = await api.post<ApiResponse<Booking>>(
      `/events/${eventId}/book`,
      { tickets },
    );
    return unwrap(response);
  },

  async mine() {
    const response = await api.get<ApiResponse<Booking[]>>('/bookings/me');
    return unwrap(response);
  },

  async cancel(id: string) {
    const response = await api.post<ApiResponse<Booking>>(
      `/bookings/${id}/cancel`,
    );
    return unwrap(response);
  },
};
