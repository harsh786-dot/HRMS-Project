import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchAttendanceOverview = createAsyncThunk(
  "attendanceOverview/fetchAttendanceOverview",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        "/api/dashboard/attendance-overview/"
      );

      return response.data.attendance_overview;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  }
);

const attendanceOverviewSlice = createSlice({
  name: "attendanceOverview",
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceOverview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAttendanceOverview.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchAttendanceOverview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });
  },
});

export default attendanceOverviewSlice.reducer;
