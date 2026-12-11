
import { configureStore } from "@reduxjs/toolkit";
import vendorReducer from "./Slices/VendorSlice";

const store = configureStore({
  reducer: {
    vendor: vendorReducer,
  },
});

export default store;
