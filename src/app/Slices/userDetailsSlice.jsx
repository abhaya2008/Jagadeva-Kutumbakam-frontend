import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  open: false,
  userDetails: null, // role will come inside userDetails
};

const userDetailsSlice = createSlice({
  name: "userDetails",
  initialState,
  reducers: {
    openUserDetails: (state, action) => {
      state.userDetails = action.payload.user; 
      state.open = true;
    },
    closeUserDetails: (state) => {
      state.open = false;
      state.userDetails = null;
    },
  },
});

export const { openUserDetails, closeUserDetails } = userDetailsSlice.actions;
export default userDetailsSlice;
