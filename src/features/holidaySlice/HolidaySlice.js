import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchHoliday = createAsyncThunk(
    "holidays/fetchHoliday",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get("/api/employees/holidays/");
            console.log("Holiday API Response:", response.data);
            return response.data.results ?? response.data.holidays ?? response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.detail ||
                error.message ||
                "Failed to fetch holidays"
            );
        }
    }
);

export const addHoliday = createAsyncThunk(
  "holidays/addHoliday",
  async (holidayData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "/api/employees/holidays/",
        holidayData
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

const HolidaySlice = createSlice({
    name: "holidays",
    initialState: {
        holidays: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchHoliday.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchHoliday.fulfilled, (state, action) => {
                state.loading = false;
                const payload = action.payload;
                state.holidays = Array.isArray(payload)
                    ? payload
                    : Array.isArray(payload?.holidays)
                    ? payload.holidays
                    : [];
                state.error = null;
            })
            .addCase(fetchHoliday.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            });
    },
});

export default HolidaySlice.reducer;
