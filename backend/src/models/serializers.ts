interface DecimalLike {
  toNumber: () => number;
}

export const toEventResponse = <T extends { ticketPrice: DecimalLike }>(event: T) => {
  const { ticketPrice, ...rest } = event;
  return { ...rest, ticketPrice: ticketPrice.toNumber() };
};

export const toBookingResponse = <
  T extends {
    totalPrice: DecimalLike;
    event?: { ticketPrice: DecimalLike } | null;
  },
>(
  booking: T,
) => {
  const { totalPrice, event, ...rest } = booking;
  return {
    ...rest,
    totalPrice: totalPrice.toNumber(),
    ...(event ? { event: toEventResponse(event) } : {}),
  };
};
