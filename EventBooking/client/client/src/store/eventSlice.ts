import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import api from '../api';

export interface EventSeat {
    seatNumber: string;
    category: string;
    price: number;
    booked: boolean;
}

export interface Event {
    _id: string;
    name: string;
    venue: string;
    description: string;
    date: string;
    seats: EventSeat[];
}

interface EventState {
    events: Event[];
    currentEvent: Event | null;
    loading: boolean;
    error: string | null;
}

interface EventsResponse {
    events: Event[];
}

interface EventResponse {
    event: Event;
}


const initialState: EventState = {
    events: [],
    currentEvent: null,
    loading: false,
    error: null,
};

export const fetchEvents = createAsyncThunk<
    Event[],
    void,
    { rejectValue: string }
>('events/fetch', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get<Event[] | EventsResponse>('/events');

        const events = Array.isArray(response.data)
            ? response.data
            : response.data.events;

        if (!Array.isArray(events)) {
            return rejectWithValue('Invalid events response from server');
        }

        return events;
    } catch (error: any) {
        return rejectWithValue(
            error.response?.data?.message ?? 'Could not load events',
        );
    }
});

export const fetchEventById = createAsyncThunk<
    Event,
    string,
    { rejectValue: string }
>('events/fetchById', async (id, { rejectWithValue }) => {
    try {
        const response = await api.get<Event | EventResponse>(
            `/events/${id}`,
        );

        const event =
            'event' in response.data ? response.data.event : response.data;

        return event;
    } catch (error: any) {
        return rejectWithValue(
            error.response?.data?.message ?? 'Could not load event',
        );
    }
});

export const eventSlice = createSlice({
    name: 'events',
    initialState,
    reducers: {
        clearCurrentEvent(state) {
            state.currentEvent = null;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchEvents.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEvents.fulfilled, (state, action) => {
                state.loading = false;
                state.events = action.payload;
            })
            .addCase(fetchEvents.rejected, (state, action) => {
                state.loading = false;
                state.events = [];
                state.error = action.payload ?? 'Could not load events';
            })
            .addCase(fetchEventById.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.currentEvent = null;
            })
            .addCase(fetchEventById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentEvent = action.payload;
            })
            .addCase(fetchEventById.rejected, (state, action) => {
                state.loading = false;
                state.currentEvent = null;
                state.error = action.payload ?? 'Could not load event';
            });
    },
});

export const { clearCurrentEvent } = eventSlice.actions;

export default eventSlice.reducer;