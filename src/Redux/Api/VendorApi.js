
import axios from "axios";

const VendorApi = axios.create({
  baseURL: "https://multivendor-car-backend.vercel.app/api/vendor",
});

// Vendor token automatically request ke saath jayega
VendorApi.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("vendorToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default VendorApi;
