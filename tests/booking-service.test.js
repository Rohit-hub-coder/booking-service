jest.mock('axios', () => ({
  get: jest.fn(),
  patch: jest.fn()
}));

jest.mock('../src/repository/booking-repository', () => {
  return jest.fn().mockImplementation(() => ({
    create: jest.fn()
  }));
});

jest.mock('../src/services/payment-service', () => {
  return jest.fn().mockImplementation(() => ({
    processPayment: jest.fn().mockResolvedValue({ success: true })
  }));
});

jest.mock('../src/models', () => ({
  Outbox: {
    create: jest.fn().mockResolvedValue({})
  }
}));

const axios = require('axios');
const BookingRepository = require('../src/repository/booking-repository');
const PaymentService = require('../src/services/payment-service');
const BookingService = require('../src/services/booking-service');

describe('BookingService.createBooking', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fails closed when the flight service response does not include verifiable seat data', async () => {
    axios.get.mockResolvedValue({ data: { ok: true } });

    const createBookingMock = jest.fn().mockResolvedValue({ id: 99 });
    BookingRepository.mockImplementation(() => ({
      create: createBookingMock
    }));

    const service = new BookingService();

    await expect(service.createBooking({ userId: 42, flightId: 1, noOfSeats: 1 })).rejects.toMatchObject({
      message: 'The flight service did not provide a usable seat count',
      name: 'Flight availability could not be verified',
      statusCode: 503
    });

    expect(axios.patch).not.toHaveBeenCalled();
    expect(createBookingMock).not.toHaveBeenCalled();
  });
});
