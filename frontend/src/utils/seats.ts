export interface Seat {
  id: string;
  row: string;
  number: number;
  taken: boolean;
}

export interface SeatRow {
  label: string;
  seats: Seat[];
}

export interface SeatMap {
  rows: SeatRow[];
  cols: number;
  capacity: number;
  available: number;
}

/** BookMyShow-style cap: at most 10 seats per booking. */
export const MAX_SEATS_PER_BOOKING = 10;

const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

const MAX_ROWS = ROW_LABELS.length;
const MAX_COLS = 20;
const MIN_CAPACITY = 48;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const hashString = (value: string) => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const seededRandom = (seed: number) => {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

/**
 * Builds a stable, BookMyShow-style seat map for an event. Big halls get the
 * widest grid we draw; a small, deterministic slice is always shown as already
 * booked so the map looks like a real auditorium rather than an empty field.
 * The available seats never exceed the event's real `seatsAvailable`.
 */
export const buildSeatMap = (eventId: string, seatsAvailable: number): SeatMap => {
  const rowsCount = clamp(
    Math.round(Math.sqrt(Math.max(seatsAvailable, MIN_CAPACITY))),
    6,
    MAX_ROWS,
  );
  const cols = clamp(
    Math.ceil((Math.max(seatsAvailable, MIN_CAPACITY) * 1.15) / rowsCount),
    8,
    MAX_COLS,
  );
  const capacity = rowsCount * cols;

  const shownAvailable = Math.min(
    Math.max(seatsAvailable, 0),
    Math.round(capacity * 0.88),
  );
  const takenCount = capacity - shownAvailable;

  const random = seededRandom(hashString(eventId));
  const taken = new Set<number>();
  while (taken.size < takenCount) {
    taken.add(Math.floor(random() * capacity));
  }

  const rows = ROW_LABELS.slice(0, rowsCount).map((label, rowIndex) => ({
    label,
    seats: Array.from({ length: cols }, (_, seatIndex) => {
      const index = rowIndex * cols + seatIndex;
      return {
        id: `${label}${seatIndex + 1}`,
        row: label,
        number: seatIndex + 1,
        taken: taken.has(index),
      };
    }),
  }));

  return { rows, cols, capacity, available: shownAvailable };
};
