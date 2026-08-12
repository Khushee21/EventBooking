import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import api from '../api';

interface UserState {
    user: { id: string; name: string; email: string } | null;
    accessToken: string | null;
    loading: boolean;
    error: string | null;
}

const initialState: UserState = {
    user: null,
    accessToken: null,
    loading: false,
    error: null
};

export const loginUser = createAsyncThunk(
    'auth/login',
    async (payload: { email: string; password: string }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/login', payload);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Login failed');
        }
    }
);

export const registerUser = createAsyncThunk(
    'auth/register',
    async (payload: { name: string; email: string; password: string }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/register', payload);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Registration failed');
        }
    }
);

export const refreshAuth = createAsyncThunk('auth/refresh', async (_, { rejectWithValue }) => {
    try {
        const response = await api.post('/auth/refresh');
        return response.data;
    } catch (error: any) {
        return rejectWithValue('Session expired');
    }
});

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout(state) {
            state.user = null;
            state.accessToken = null;
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action: PayloadAction<any>) => {
                state.loading = false;
                state.user = action.payload.user;
                state.accessToken = action.payload.accessToken;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action: PayloadAction<any>) => {
                state.loading = false;
                state.user = action.payload.user;
                state.accessToken = action.payload.accessToken;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(refreshAuth.fulfilled, (state, action: PayloadAction<any>) => {
                state.user = action.payload.user;
                state.accessToken = action.payload.accessToken;
            })
            .addCase(refreshAuth.rejected, (state) => {
                state.user = null;
                state.accessToken = null;
            });
    }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
