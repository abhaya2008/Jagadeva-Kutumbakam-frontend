import { createSlice } from '@reduxjs/toolkit';
import { AUTH_CONSTANT } from '@src/constants/ui-constants';


const initialState = {
  isUserLoggedIn: null,
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthState: (state, action) => {
      if (action.payload !== undefined) {
        state.isUserLoggedIn = action.payload;
      } else {
        const token = JSON.parse(localStorage.getItem(AUTH_CONSTANT.TOKEN));
        state.isUserLoggedIn = !!token;
        state.token = token || null;
      }
    },

    login: (state, action) => {
      localStorage.setItem(AUTH_CONSTANT.TOKEN, JSON.stringify(action.payload));
      state.isUserLoggedIn = true;
      state.token = action.payload;
    },

    logout: (state) => {
      localStorage.removeItem(AUTH_CONSTANT.TOKEN);
      state.isUserLoggedIn = false;
      state.token = null;
    },
  },
});

export const { setAuthState, login, logout } = authSlice.actions;

export default authSlice;
