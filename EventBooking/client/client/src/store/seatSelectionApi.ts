import axios from 'axios';
import api from '../api';


export interface CreateSeatSelectionPayload {
    eventId: string;
    seats: string[];
}

export interface SeatSelectionSeat {
    seatNumber: string;
    category: string;
    price: number;
    booked: boolean;
}

export interface SeatSelectionEvent {
    _id: string;
    name: string;
    venue: string;
    description?: string;
    date: string;
    seats: SeatSelectionSeat[];
}

export interface SeatSelectionBooking {
    _id: string;
    user: string | Record<string, unknown>;
    event: string | Record<string, unknown>;
    seats: string[];
    totalAmount?: number;
    status: string;
    createdAt?: string;
    updatedAt?: string;
}

interface BookingResponse {
    booking: SeatSelectionBooking;
}

const isBookingResponse = (
    response: SeatSelectionBooking | BookingResponse,
): response is BookingResponse => 'booking' in response;

export const createSeatSelectionBooking = async (
    payload: CreateSeatSelectionPayload,
    accessToken: string,
): Promise<SeatSelectionBooking> => {
    try {
        const response = await api
            .post<SeatSelectionBooking | BookingResponse>(
                `/events/${payload.eventId}/book`,
                { seats: payload.seats },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                },
            );

        const booking = isBookingResponse(response.data)
            ? response.data.booking
            : response.data;

        if (!booking?._id) {
            throw new Error('Invalid booking response from server.');
        }

        return booking;
    } catch (error: unknown) {
        if (axios.isAxiosError<{ message?: string }>(error)) {
            throw new Error(
                error.response?.data?.message ??
                'Booking failed. Please try again.',
            );
        }

        throw error;
    }
};

export const getSeatSelectionEvent = async (
    eventId: string,
    accessToken: string,
): Promise<SeatSelectionEvent> => {
    try {
        const response = await api.get<{
            event: SeatSelectionEvent;
        }>(`/${eventId}/seat-selection`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!response.data.event?._id) {
            throw new Error('Invalid event response from server.');
        }

        return response.data.event;
    } catch (error: unknown) {
        if (axios.isAxiosError<{ message?: string }>(error)) {
            throw new Error(
                error.response?.data?.message ??
                'Unable to load seat selection.',
            );
        }

        throw error;
    }
};