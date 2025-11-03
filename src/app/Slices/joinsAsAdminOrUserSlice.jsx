
import { createSlice } from '@reduxjs/toolkit';

const joinsAsAdminOrUserSlice = createSlice({
  name: 'joinsAsAdminOrUser',
  initialState: {
    openPopup: false,
  },
  reducers: {
    setOpenPopup: (state, action) => {
      state.openPopup = action.payload;
    },
  },
});

export const { setOpenPopup } = joinsAsAdminOrUserSlice.actions;

export default joinsAsAdminOrUserSlice;