import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";
// CLOCK IN
export const clockIn = createAsyncThunk(
  "clock/clockIn",
  async (payload = {}, { rejectWithValue }) => {
    try {
      const token = sessionStorage.getItem("access");
      if (!token) {
        return rejectWithValue("Access token not found. Please login again.");
      }
      const response = await api.post(
        "employees/clock-in/",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("CLOCK IN RESPONSE:", response.data);
      return response.data;
    } catch (error) {
      console.error("CLOCK IN ERROR:", error.response?.data);
      return rejectWithValue(
        error.response?.data || "Clock In failed"
      );
    }
  }
);
// CLOCK OUT
export const clockOut = createAsyncThunk(
  "clock/clockOut",
  async (payload = {}, { rejectWithValue }) => {
    try {
      const token = sessionStorage.getItem("access");
      if (!token) {
        return rejectWithValue(
          "Access token not found. Please login again."
        );
      }
      console.log("CLOCK OUT PAYLOAD:", payload);
      
      const response = await api.post(
        "employees/clock-out/",
        {
          latitude: payload.latitude,
          longitude: payload.longitude,
          timezone: payload.timezone,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("CLOCK OUT RESPONSE:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "CLOCK OUT ERROR:",
        error.response?.data
      );

      return rejectWithValue(
        error.response?.data || "Clock Out failed"
      );
    }
  }
)
// BREAK API
export const fetchBreak = createAsyncThunk(
  "clock/fetchBreak",
  async (payload = {}, { rejectWithValue }) => {
    try {
      const token = sessionStorage.getItem("access");

      if (!token) {
        return rejectWithValue(
          "Access token not found. Please login again."
        );
      }
      const response = await api.post(
        "employees/breaks/",
        {
          action: payload.action,
          reason: payload.reason,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("BREAK API RESPONSE:", response.data);
      return response.data;
    } catch (error) {
      console.error("BREAK API ERROR:", error.response?.data);
      console.log(
        "ALLOWED BREAK REASONS:",
        error.response?.data?.allowed_reasons
      );

      return rejectWithValue(
        error.response?.data || "Break API failed"
      );
    }
  }
);

const ClockSlice = createSlice({
  name: "clock",
  initialState: {
    data: null,
    clockOutData: null,
    breakData: null,
    loading: false,
    clockOutLoading: false,
    breakLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      // CLOCK IN
      .addCase(clockIn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(clockIn.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })

      .addCase(clockIn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // CLOCK OUT
      .addCase(clockOut.pending, (state) => {
        state.clockOutLoading = true;
        state.error = null;
      })

      .addCase(clockOut.fulfilled, (state, action) => {
        state.clockOutLoading = false;
        state.clockOutData = action.payload;
      })

      .addCase(clockOut.rejected, (state, action) => {
        state.clockOutLoading = false;
        state.error = action.payload;
      })

      // BREAK
      .addCase(fetchBreak.pending, (state) => {
        state.breakLoading = true;
        state.error = null;
      })

      .addCase(fetchBreak.fulfilled, (state, action) => {
        state.breakLoading = false;
        state.breakData = action.payload;
      })

      .addCase(fetchBreak.rejected, (state, action) => {
        state.breakLoading = false;
        state.error = action.payload;
      })
  },
});

export default ClockSlice.reducer;
