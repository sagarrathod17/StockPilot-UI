import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthResponse, UserProfile } from "@/types/api.types";

interface AuthState {
  user: UserProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

const storedUser = localStorage.getItem("sp_user");
const storedToken = localStorage.getItem("sp_access_token");
const storedRefresh = localStorage.getItem("sp_refresh_token");

const initialState: AuthState = {
  user: storedUser ? (JSON.parse(storedUser) as UserProfile) : null,
  accessToken: storedToken,
  refreshToken: storedRefresh,
  isAuthenticated: Boolean(storedToken && storedUser),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<AuthResponse>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;
      localStorage.setItem("sp_access_token", action.payload.accessToken);
      localStorage.setItem("sp_refresh_token", action.payload.refreshToken);
      localStorage.setItem("sp_user", JSON.stringify(action.payload.user));
    },
    logoutState(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem("sp_access_token");
      localStorage.removeItem("sp_refresh_token");
      localStorage.removeItem("sp_user");
    },
  },
});

export const { setCredentials, logoutState } = authSlice.actions;
export default authSlice.reducer;
