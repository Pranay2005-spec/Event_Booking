export type Role = 'USER' | 'ADMIN';
export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
}

export interface Event {
  id: string;
  code: string;
  name: string;
  artist: string | null;
  venue: string;
  city: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  userId: string;
  eventId: string;
  bookedAt: string;
  cancelledAt: string | null;
  event: Event;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

export interface EventInput {
  code: string;
  name: string;
  artist?: string;
  venue: string;
  city?: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export type EventUpdateInput = Omit<EventInput, 'seatsAvailable'>;

export interface EventFilters {
  name?: string;
  venue?: string;
  city?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorPayload {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>;
}
