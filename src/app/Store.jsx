import { configureStore } from "@reduxjs/toolkit";
import joinsAsAdminOrUserSlice from "@src/app/Slices/joinsAsAdminOrUserSlice";
import authSlice from "@src/app/Slices/authSlice";
import userDetailsSlice from "@src/app/Slices/userDetailsSlice";
import loaderSlice from "@src/app/Slices/loaderSlice";

const Store = configureStore({
  reducer: {
    joinsAsAdminOrUser: joinsAsAdminOrUserSlice.reducer,
    auth: authSlice.reducer,
    userDetails: userDetailsSlice.reducer,
    spinner: loaderSlice.reducer,
  },
});

export default Store;
