import api from "./api";

export const bookingService = {
  createBooking: async (payload) => {
    const response = await api.post("/bookings", payload);
    return response.data;
  },
  myBookings: async () => {
    const response = await api.get("/bookings/me");
    return response.data;
  },
  allBookings: async (params) => {
    const response = await api.get("/bookings", { params });
    return response.data;
  }
};
