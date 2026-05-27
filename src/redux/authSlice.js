import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { loginApi, refreshTokenApi } from "../api/authApi";
import tokenStorage from "../utils/tokenStorage";

export const login = createAsyncThunk(
    "auth/login",
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await loginApi(credentials);
            const responseData = response.data;
            const data = responseData?.data || responseData;
            
            const accessToken = data?.access_token || data?.token;
            const refreshToken = data?.refresh_token;
            const user = data?.user || data;

            if (accessToken) {
                await tokenStorage.saveToken(accessToken, refreshToken || "");
            }

            return { user, accessToken, refreshToken };
        } catch (error) {
            console.error("Login slice error:", error);
            const errorMessage = error.response?.data?.message || error.message || "Login failed";
            return rejectWithValue(errorMessage);
        }
    }
);

export const logout = createAsyncThunk(
    "auth/logout",
    async (_, { rejectWithValue }) => {
        try {
            await tokenStorage.clearToken();
            return null;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const initializeAuth = createAsyncThunk(
    "auth/initialize",
    async (_, { rejectWithValue }) => {
        try {
            const accessToken = await tokenStorage.getAccessToken();
            const refreshToken = await tokenStorage.getRefreshToken();
            if (accessToken) {
                return { accessToken, refreshToken };
            }
            return null;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false,
    isAuthInitialized: false,
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload) {
                    state.user = action.payload.user;
                    state.token = action.payload.accessToken;
                    state.refreshToken = action.payload.refreshToken;
                    state.isAuthenticated = !!action.payload.accessToken;
                }
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Login failed";
                state.isAuthenticated = false;
            })
            .addCase(logout.fulfilled, (state) => {
                state.user = null;
                state.token = null;
                state.refreshToken = null;
                state.isAuthenticated = false;
                state.error = null;
            })

            .addCase(initializeAuth.pending, (state) => {
                state.loading = true;
            })
            .addCase(initializeAuth.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthInitialized = true;
                if (action.payload) {
                    state.token = action.payload.accessToken;
                    state.refreshToken = action.payload.refreshToken;
                    state.isAuthenticated = true;
                } else {
                    state.isAuthenticated = false;
                }
            })
            .addCase(initializeAuth.rejected, (state) => {
                state.loading = false;
                state.isAuthInitialized = true;
                state.isAuthenticated = false;
            });
    },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
