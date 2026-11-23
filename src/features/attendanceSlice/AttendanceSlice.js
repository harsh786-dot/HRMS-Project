import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchAttendance = createAsyncThunk(
  "attendance/fetchAttendance",
  async (_, { rejectWithValue }) => {
    try {
      const token = sessionStorage.getItem("access");
      if (!token) {
        return rejectWithValue("Access token not found. Please login again.");
      }
      const response = await axios.get(
        "/api/dashboard/today-attendance/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("ATTENDANCE RESPONSE:", response.data);
      return response.data.attendance || [];
    } catch (error) {
      console.log("ATTENDANCE STATUS:", error.response?.status);
      console.log("ATTENDANCE ERROR:", error.response?.data);

      return rejectWithValue(
        error.response?.data || "Unable to load attendance"
      );
    }
  }
);
const AttendanceSlice = createSlice({
  name: "attendance",
  initialState: {
    data: [],
    loading: false,
    error: null,
  },

  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default AttendanceSlice.reducer;
