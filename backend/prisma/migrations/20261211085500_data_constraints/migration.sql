-- Database-level guard rails for ticket inventory and booking values.
ALTER TABLE "Event"
  ADD CONSTRAINT "Event_ticketPrice_check" CHECK ("ticketPrice" >= 0),
  ADD CONSTRAINT "Event_seatsAvailable_check" CHECK ("seatsAvailable" >= 0);

ALTER TABLE "Booking"
  ADD CONSTRAINT "Booking_tickets_check" CHECK ("tickets" > 0),
  ADD CONSTRAINT "Booking_totalPrice_check" CHECK ("totalPrice" >= 0);
