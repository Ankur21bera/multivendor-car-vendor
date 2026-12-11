
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import VendorApi from "../Api/VendorApi";

// 1. Register Vendor
export const registerVendor = createAsyncThunk(
  "vendor/register",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.post("/register-vendor", formData);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// 2. Login Vendor
export const loginVendor = createAsyncThunk(
  "vendor/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.post("/login-vendor", credentials);

      if (data.token) {
        sessionStorage.setItem("vendorToken", data.token);
      }

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// 3. Forgot Password
export const forgotVendorPassword = createAsyncThunk(
  "vendor/forgotPassword",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.post("/forgot-vendor", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// 4. Resend OTP
export const resendVendorOtp = createAsyncThunk(
  "vendor/resendOtp",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.post("/resend-otp", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// 5. Verify OTP
export const verifyVendorOtp = createAsyncThunk(
  "vendor/verifyOtp",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.post("/verify-otp", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// 6. Reset Password
export const resetVendorPassword = createAsyncThunk(
  "vendor/resetPassword",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.post("/reset-password", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);


 // 7. Get Vendor Profile
export const getVendorProfile = createAsyncThunk(
  "vendor/getProfile",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/profile");
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// 8. Update Vendor Profile
export const updateVendorProfile = createAsyncThunk(
  "vendor/updateProfile",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.put("/update-profile", formData);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);


// 9. Add Car
export const addVendorCar = createAsyncThunk(
  "vendor/addCar",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.post("/add-car", formData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 10. Get All Vendor Cars
export const getVendorCars = createAsyncThunk(
  "vendor/getCars",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/my-cars");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 11. Get Single Car Details
export const getVendorCarDetails = createAsyncThunk(
  "vendor/getCarDetails",
  async (carId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get(`/my-cars/${carId}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 12. Update Car
export const updateVendorCar = createAsyncThunk(
  "vendor/updateCar",
  async ({ carId, formData }, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.put(`/update-car/${carId}`, formData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 13. Delete Car
export const deleteVendorCar = createAsyncThunk(
  "vendor/deleteCar",
  async (carId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.delete(`/delete-cars/${carId}`);
      return { ...data, carId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 14. Update Car Availability
export const updateVendorCarAvailability = createAsyncThunk(
  "vendor/updateCarAvailability",
  async ({ carId, ...availabilityData }, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.patch(
        `/availability/${carId}`,
        availabilityData
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);



 // 15. Add Unavailable Dates
export const addVendorUnavailableDates = createAsyncThunk(
  "vendor/addUnavailableDates",
  async (datesData, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.post(
        "/add-unavailable-dates",
        datesData
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 16. Get Car Availability Calendar
export const getVendorCarCalendar = createAsyncThunk(
  "vendor/getCarCalendar",
  async (carId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get(`/calendar/${carId}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 17. Delete Unavailable Dates
export const deleteVendorUnavailableDates = createAsyncThunk(
  "vendor/deleteUnavailableDates",
  async (availabilityId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.delete(
        `/delete-unavailable-dates/${availabilityId}`
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);


// 18. Get Vendor Notifications
export const getVendorNotifications = createAsyncThunk(
  "vendor/getNotifications",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/my-notifications");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 19. Get Unread Notification Count
export const getVendorUnreadCount = createAsyncThunk(
  "vendor/getUnreadCount",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/unread-count");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 20. Mark Single Notification As Read
export const markVendorNotificationRead = createAsyncThunk(
  "vendor/markNotificationRead",
  async (notificationId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.patch(`/read/${notificationId}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 21. Mark All Notifications As Read
export const markAllVendorNotificationsRead = createAsyncThunk(
  "vendor/markAllNotificationsRead",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.patch("/read-all");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 22. Delete Single Notification
export const deleteVendorNotification = createAsyncThunk(
  "vendor/deleteNotification",
  async (notificationId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.delete(`/delete/${notificationId}`);
      return { ...data, notificationId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 23. Delete All Notifications
export const deleteAllVendorNotifications = createAsyncThunk(
  "vendor/deleteAllNotifications",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.delete("/delete-all");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);


// 24. Get All Bookings
export const getVendorBookings = createAsyncThunk(
  "vendor/getBookings",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/bookings");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 25. Get Booking Details
export const getVendorBookingDetails = createAsyncThunk(
  "vendor/getBookingDetails",
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get(`/booking/${bookingId}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 26. Get Pending Bookings
export const getVendorPendingBookings = createAsyncThunk(
  "vendor/getPendingBookings",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/pending-bookings");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 27. Confirm Booking
export const confirmVendorBooking = createAsyncThunk(
  "vendor/confirmBooking",
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.patch(
        `/confirm-booking/${bookingId}`
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 28. Reject Booking
export const rejectVendorBooking = createAsyncThunk(
  "vendor/rejectBooking",
  async ({ bookingId, reason }, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.patch(
        `/reject-booking/${bookingId}`,
        { reason }
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 29. Get Active Bookings
export const getVendorActiveBookings = createAsyncThunk(
  "vendor/getActiveBookings",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/active-bookings");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 30. Get Completed Bookings
export const getVendorCompletedBookings = createAsyncThunk(
  "vendor/getCompletedBookings",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/completed-bookings");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 31. Cancel Booking
export const cancelVendorBooking = createAsyncThunk(
  "vendor/cancelBooking",
  async ({ bookingId, reason }, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.patch(
        `/cancel-booking/${bookingId}`,
        { reason }
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 32. Complete Booking
export const completeVendorBooking = createAsyncThunk(
  "vendor/completeBooking",
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.patch(
        `/complete-booking/${bookingId}`
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 33. Get Booking History
export const getVendorBookingHistory = createAsyncThunk(
  "vendor/getBookingHistory",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/booking-history");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// ================= PAYMENT THUNKS =================

// 34. Get All Payments
export const getVendorPayments = createAsyncThunk(
  "vendor/getPayments",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/payments");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 35. Get Payment Details
export const getVendorPaymentDetails = createAsyncThunk(
  "vendor/getPaymentDetails",
  async (paymentId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get(`/payment/${paymentId}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 36. Get Pending COD Payments
export const getVendorPendingCODPayments = createAsyncThunk(
  "vendor/getPendingCODPayments",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/pending-cod-payments");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 37. Confirm COD Payment
export const confirmVendorCODPayment = createAsyncThunk(
  "vendor/confirmCODPayment",
  async (paymentId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.patch(
        `/confirm-cod-payment/${paymentId}`
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 38. Get Payment Summary
export const getVendorPaymentSummary = createAsyncThunk(
  "vendor/getPaymentSummary",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/payment-summary");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 39. Get Paid Payments
export const getVendorPaidPayments = createAsyncThunk(
  "vendor/getPaidPayments",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/paid-payments");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// ================= REVIEW THUNKS =================

// 40. Get All Reviews
export const getVendorReviews = createAsyncThunk(
  "vendor/getReviews",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/reviews");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 41. Get Review Details
export const getVendorReviewDetails = createAsyncThunk(
  "vendor/getReviewDetails",
  async (reviewId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get(`/review/${reviewId}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 42. Get Car Reviews
export const getVendorCarReviews = createAsyncThunk(
  "vendor/getCarReviews",
  async (carId, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get(`/car-reviews/${carId}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 43. Get Rating Summary
export const getVendorRatingSummary = createAsyncThunk(
  "vendor/getRatingSummary",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/rating-summary");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 44. Get Rating Breakdown
export const getVendorRatingBreakdown = createAsyncThunk(
  "vendor/getRatingBreakdown",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/rating-breakdown");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 45. Get Latest Reviews
export const getVendorLatestReviews = createAsyncThunk(
  "vendor/getLatestReviews",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/latest-reviews");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// ================= DASHBOARD THUNKS =================

// 46. Get Vendor Dashboard
export const getVendorDashboard = createAsyncThunk(
  "vendor/getDashboard",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/dashboard");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 47. Get Recent Bookings
export const getVendorRecentBookings = createAsyncThunk(
  "vendor/getRecentBookings",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/recent-bookings");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 48. Get Monthly Earnings
export const getVendorMonthlyEarnings = createAsyncThunk(
  "vendor/getMonthlyEarnings",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await VendorApi.get("/monthly-earnings");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const vendorSlice = createSlice({
  name: "vendor",
  initialState: {
    vendor: null,
    token: sessionStorage.getItem("vendorToken") || null,
    loading: false,
    error: null,
    successMessage: null,
    cars: [],
    car: null,
    calendar: [],
    notifications: [],
    unreadCount: 0,
    bookings: [],
booking: null,
pendingBookings: [],
activeBookings: [],
completedBookings: [],
bookingHistory: [],
payments: [],
payment: null,
pendingCODPayments: [],
paymentSummary: null,
paidPayments: [],
reviews: [],
review: null,
carReviews: [],
ratingSummary: null,
ratingBreakdown: null,
latestReviews: [],
dashboard: null,
recentBookings: [],
monthlyEarnings: [],
  },

  reducers: {
    logoutVendor: (state) => {
      state.vendor = null;
      state.token = null;
      state.error = null;
      state.successMessage = null;
      sessionStorage.removeItem("vendorToken");
    },

    clearVendorMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Register
      .addCase(registerVendor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerVendor.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })
      .addCase(registerVendor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Login
      .addCase(loginVendor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginVendor.fulfilled, (state, action) => {
        state.loading = false;
        state.vendor = action.payload.vendor;
        state.token = action.payload.token;
        state.successMessage = action.payload.message;
      })
      .addCase(loginVendor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Forgot Password
      .addCase(forgotVendorPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forgotVendorPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })
      .addCase(forgotVendorPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Resend OTP
      .addCase(resendVendorOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resendVendorOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })
      .addCase(resendVendorOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Verify OTP
      .addCase(verifyVendorOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyVendorOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })
      .addCase(verifyVendorOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Reset Password
      .addCase(resetVendorPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetVendorPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })
      .addCase(resetVendorPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Vendor Profile
      .addCase(getVendorProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getVendorProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.vendor = action.payload.vendor;
      })
      .addCase(getVendorProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update Vendor Profile
      .addCase(updateVendorProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateVendorProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.vendor = action.payload.vendor;
        state.successMessage = action.payload.message;
      })
      .addCase(updateVendorProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add Car
      .addCase(addVendorCar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addVendorCar.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })
      .addCase(addVendorCar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get All Cars
      .addCase(getVendorCars.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getVendorCars.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = action.payload.cars;
      })
      .addCase(getVendorCars.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Single Car
      .addCase(getVendorCarDetails.fulfilled, (state, action) => {
        state.car = action.payload.car;
      })

      // Update Car
      .addCase(updateVendorCar.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })

      // Delete Car
      .addCase(deleteVendorCar.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = state.cars.filter(
          (car) => car._id !== action.payload.carId
        );
      })

      // Update Availability
      .addCase(updateVendorCarAvailability.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })

      // Add Unavailable Dates
      .addCase(addVendorUnavailableDates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addVendorUnavailableDates.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })
      .addCase(addVendorUnavailableDates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Car Calendar
      .addCase(getVendorCarCalendar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getVendorCarCalendar.fulfilled, (state, action) => {
        state.loading = false;
        state.calendar = action.payload.calendar;
      })
      .addCase(getVendorCarCalendar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete Unavailable Dates
      .addCase(deleteVendorUnavailableDates.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })

      // Get Notifications
      .addCase(getVendorNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getVendorNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload.notifications || [];
      })
      .addCase(getVendorNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Unread Count
      .addCase(getVendorUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.unreadCount;
      })

      // Mark Single Notification Read
      .addCase(markVendorNotificationRead.fulfilled, (state, action) => {
        const updatedNotification = action.payload.notification;

        state.notifications = state.notifications.map((item) =>
          item._id === updatedNotification._id
            ? updatedNotification
            : item
        );

        state.unreadCount = Math.max(0, state.unreadCount - 1);
      })

      // Mark All Notifications Read
      .addCase(markAllVendorNotificationsRead.fulfilled, (state) => {
        state.notifications = state.notifications.map((item) => ({
          ...item,
          isRead: true,
        }));

        state.unreadCount = 0;
      })

      // Delete Single Notification
      .addCase(deleteVendorNotification.fulfilled, (state, action) => {
        const deleted = state.notifications.find(
          (item) => item._id === action.payload.notificationId
        );

        if (deleted && !deleted.isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }

        state.notifications = state.notifications.filter(
          (item) => item._id !== action.payload.notificationId
        );
      })

      // Delete All Notifications
      .addCase(deleteAllVendorNotifications.fulfilled, (state) => {
        state.notifications = [];
        state.unreadCount = 0;
      })
      // ================= BOOKING REDUCERS =================

// Get All Bookings
.addCase(getVendorBookings.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorBookings.fulfilled, (state, action) => {
  state.loading = false;
  state.bookings = action.payload.bookings || [];
})
.addCase(getVendorBookings.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Booking Details
.addCase(getVendorBookingDetails.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorBookingDetails.fulfilled, (state, action) => {
  state.loading = false;
  state.booking = action.payload.booking || null;
})
.addCase(getVendorBookingDetails.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Pending Bookings
.addCase(getVendorPendingBookings.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorPendingBookings.fulfilled, (state, action) => {
  state.loading = false;
  state.pendingBookings = action.payload.bookings || [];
})
.addCase(getVendorPendingBookings.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Confirm Booking
.addCase(confirmVendorBooking.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(confirmVendorBooking.fulfilled, (state, action) => {
  state.loading = false;
  state.booking = action.payload.booking || null;
  state.successMessage = action.payload.message;
})
.addCase(confirmVendorBooking.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Reject Booking
.addCase(rejectVendorBooking.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(rejectVendorBooking.fulfilled, (state, action) => {
  state.loading = false;
  state.booking = action.payload.booking || null;
  state.successMessage = action.payload.message;
})
.addCase(rejectVendorBooking.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Active Bookings
.addCase(getVendorActiveBookings.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorActiveBookings.fulfilled, (state, action) => {
  state.loading = false;
  state.activeBookings = action.payload.bookings || [];
})
.addCase(getVendorActiveBookings.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Completed Bookings
.addCase(getVendorCompletedBookings.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorCompletedBookings.fulfilled, (state, action) => {
  state.loading = false;
  state.completedBookings = action.payload.bookings || [];
})
.addCase(getVendorCompletedBookings.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Cancel Booking
.addCase(cancelVendorBooking.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(cancelVendorBooking.fulfilled, (state, action) => {
  state.loading = false;
  state.booking = action.payload.booking || null;
  state.successMessage = action.payload.message;
})
.addCase(cancelVendorBooking.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Complete Booking
.addCase(completeVendorBooking.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(completeVendorBooking.fulfilled, (state, action) => {
  state.loading = false;
  state.booking = action.payload.booking || null;
  state.successMessage = action.payload.message;
})
.addCase(completeVendorBooking.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Booking History
.addCase(getVendorBookingHistory.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorBookingHistory.fulfilled, (state, action) => {
  state.loading = false;
  state.bookingHistory = action.payload.bookings || [];
})
.addCase(getVendorBookingHistory.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})
// ================= PAYMENT REDUCERS =================

// Get All Payments
.addCase(getVendorPayments.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorPayments.fulfilled, (state, action) => {
  state.loading = false;
  state.payments = action.payload.payments || [];
})
.addCase(getVendorPayments.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Payment Details
.addCase(getVendorPaymentDetails.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorPaymentDetails.fulfilled, (state, action) => {
  state.loading = false;
  state.payment = action.payload.payment || null;
})
.addCase(getVendorPaymentDetails.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Pending COD Payments
.addCase(getVendorPendingCODPayments.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorPendingCODPayments.fulfilled, (state, action) => {
  state.loading = false;
  state.pendingCODPayments = action.payload.payments || [];
})
.addCase(getVendorPendingCODPayments.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Confirm COD Payment
.addCase(confirmVendorCODPayment.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(confirmVendorCODPayment.fulfilled, (state, action) => {
  state.loading = false;
  state.payment = action.payload.payment || null;
  state.successMessage = action.payload.message;
})
.addCase(confirmVendorCODPayment.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Payment Summary
.addCase(getVendorPaymentSummary.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorPaymentSummary.fulfilled, (state, action) => {
  state.loading = false;
  state.paymentSummary = action.payload.summary || action.payload;
})
.addCase(getVendorPaymentSummary.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Paid Payments
.addCase(getVendorPaidPayments.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorPaidPayments.fulfilled, (state, action) => {
  state.loading = false;
  state.paidPayments = action.payload.payments || [];
})
.addCase(getVendorPaidPayments.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})
// ================= REVIEW REDUCERS =================

// Get All Reviews
.addCase(getVendorReviews.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorReviews.fulfilled, (state, action) => {
  state.loading = false;
  state.reviews = action.payload.reviews || [];
})
.addCase(getVendorReviews.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Review Details
.addCase(getVendorReviewDetails.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorReviewDetails.fulfilled, (state, action) => {
  state.loading = false;
  state.review = action.payload.review || null;
})
.addCase(getVendorReviewDetails.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Car Reviews
.addCase(getVendorCarReviews.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorCarReviews.fulfilled, (state, action) => {
  state.loading = false;
  state.carReviews = action.payload.reviews || [];
})
.addCase(getVendorCarReviews.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Rating Summary
.addCase(getVendorRatingSummary.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorRatingSummary.fulfilled, (state, action) => {
  state.loading = false;
  state.ratingSummary = action.payload.summary || action.payload;
})
.addCase(getVendorRatingSummary.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Rating Breakdown
.addCase(getVendorRatingBreakdown.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorRatingBreakdown.fulfilled, (state, action) => {
  state.loading = false;
  state.ratingBreakdown = action.payload.breakdown || action.payload;
})
.addCase(getVendorRatingBreakdown.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Latest Reviews
.addCase(getVendorLatestReviews.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorLatestReviews.fulfilled, (state, action) => {
  state.loading = false;
  state.latestReviews = action.payload.reviews || [];
})
.addCase(getVendorLatestReviews.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})
// ================= DASHBOARD REDUCERS =================

// Get Vendor Dashboard
.addCase(getVendorDashboard.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorDashboard.fulfilled, (state, action) => {
  state.loading = false;
  state.dashboard = action.payload.dashboard || action.payload;
})
.addCase(getVendorDashboard.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Recent Bookings
.addCase(getVendorRecentBookings.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorRecentBookings.fulfilled, (state, action) => {
  state.loading = false;
  state.recentBookings = action.payload.bookings || [];
})
.addCase(getVendorRecentBookings.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})

// Get Monthly Earnings
.addCase(getVendorMonthlyEarnings.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(getVendorMonthlyEarnings.fulfilled, (state, action) => {
  state.loading = false;
  state.monthlyEarnings = action.payload.monthlyEarnings || [];
})
.addCase(getVendorMonthlyEarnings.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})
  },
});

export const { logoutVendor, clearVendorMessages } = vendorSlice.actions;

export default vendorSlice.reducer;
