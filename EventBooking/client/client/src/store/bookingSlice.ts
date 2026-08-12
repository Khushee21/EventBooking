import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from './index';
import api from '../api';

export interface Booking {
    _id: string;
    user: string | Record<string, unknown>;
    event: string | Record<string, unknown>;
    seats: string[];
    totalAmount?: number;
    status: string;
    createdAt?: string;
    updatedAt?: string;
}

interface BookingState {
    bookings: Booking[];
    confirmation: Booking | null;
    loading: boolean;
    error: string | null;
}

interface BookingsResponse {
    bookings: Booking[];
}

interface BookingResponse {
    booking: Booking;
}

interface ApiError {
    message?: string;
}

interface CreateBookingPayload {
    eventId: string;
    seats: string[];
}

interface BookingThunkConfig {
    state: RootState;
    rejectValue: string;
}

const getAuthorizationConfig = (getState: () => RootState) => {
    const accessToken = getState().auth.accessToken;

    if (!accessToken) {
        return null;
    }

    return {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    };
};

const initialState: BookingState = {
    bookings: [],
    confirmation: null,
    loading: false,
    error: null,
};

const getErrorMessage = (
    error: unknown,
    fallbackMessage: string,
): string => {
    if (
        typeof error === 'object' &&
        error !== null &&
        'response' in error
    ) {
        const response = (
            error as {
                response?: {
                    data?: ApiError;
                };
            }
        ).response;

        return response?.data?.message ?? fallbackMessage;
    }

    return fallbackMessage;
};

export const fetchBookings = createAsyncThunk<
    Booking[],
    void,
    BookingThunkConfig
>(
    'bookings/fetch',
    async (_, { getState, rejectWithValue }) => {
        const config = getAuthorizationConfig(getState);

        if (!config) {
            return rejectWithValue('Please log in to view your bookings');
        }

        try {
            const response = await api.get<Booking[] | BookingsResponse>(
                '/bookings',
                config,
            );

            const bookings = Array.isArray(response.data)
                ? response.data
                : response.data.bookings;

            if (!Array.isArray(bookings)) {
                return rejectWithValue(
                    'Invalid bookings response from server',
                );
            }

            return bookings;
        } catch (error: unknown) {
            return rejectWithValue(
                getErrorMessage(error, 'Could not load booking history'),
            );
        }
    },
);

export const createBooking = createAsyncThunk<
    Booking,
    CreateBookingPayload,
    BookingThunkConfig
>(
    'bookings/create',
    async ({ eventId, seats }, { getState, rejectWithValue }) => {
        const config = getAuthorizationConfig(getState);

        if (!config) {
            return rejectWithValue('Please log in before booking seats');
        }

        try {
            const response = await api.post<Booking | BookingResponse>(
                `/events/${eventId}/book`,
                { seats },
                config,
            );

            const booking =
                'booking' in response.data
                    ? response.data.booking
                    : response.data;

            if (!booking?._id) {
                return rejectWithValue(
                    'Invalid booking response from server',
                );
            }

            return booking;
        } catch (error: unknown) {
            return rejectWithValue(
                getErrorMessage(error, 'Booking failed'),
            );
        }
    },
);

export const cancelBooking = createAsyncThunk<
    Booking,
    string,
    BookingThunkConfig
>(
    'bookings/cancel',
    async (id, { getState, rejectWithValue }) => {
        const config = getAuthorizationConfig(getState);

        if (!config) {
            return rejectWithValue('Please log in to cancel this booking');
        }

        try {
            const response = await api.post<Booking | BookingResponse>(
                `/bookings/${id}/cancel`,
                {},
                config,
            );

            const booking =
                'booking' in response.data
                    ? response.data.booking
                    : response.data;

            if (!booking?._id) {
                return rejectWithValue(
                    'Invalid cancellation response from server',
                );
            }

            return booking;
        } catch (error: unknown) {
            return rejectWithValue(
                getErrorMessage(error, 'Cancellation failed'),
            );
        }
    },
);
export const bookingSlice = createSlice({
    name: 'bookings',
    initialState,
    reducers: {
        clearConfirmation(state) {
            state.confirmation = null;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchBookings.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchBookings.fulfilled, (state, action) => {
                state.loading = false;
                state.bookings = action.payload;
            })
            .addCase(fetchBookings.rejected, (state, action) => {
                state.loading = false;
                state.bookings = [];
                state.error =
                    action.payload ?? 'Could not load booking history';
            })

            .addCase(createBooking.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.confirmation = null;
            })
            .addCase(createBooking.fulfilled, (state, action) => {
                state.loading = false;
                state.confirmation = action.payload;
                state.bookings.unshift(action.payload);
            })
            .addCase(createBooking.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Booking failed';
            })

            .addCase(cancelBooking.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(cancelBooking.fulfilled, (state, action) => {
                state.loading = false;

                const bookingIndex = state.bookings.findIndex(
                    (booking) => booking._id === action.payload._id,
                );

                if (bookingIndex !== -1) {
                    state.bookings[bookingIndex] = action.payload;
                }

                if (state.confirmation?._id === action.payload._id) {
                    state.confirmation = action.payload;
                }
            })
            .addCase(cancelBooking.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Cancellation failed';
            });
    },
});

export const { clearConfirmation } = bookingSlice.actions;

export default bookingSlice.reducer;