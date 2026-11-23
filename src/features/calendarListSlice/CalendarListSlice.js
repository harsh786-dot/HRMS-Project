import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchCalendarList = createAsyncThunk(
  "calendarList/fetchCalendarList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        "/api/dashboard/my-schedule/"
      );

      return response.data.events;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  }
);

export const createCalendarTask = createAsyncThunk(
  "calendarList/createCalendarTask",
  async (taskData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "/api/dashboard/my-schedule/",
        taskData
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  }
);

const calendarListSlice = createSlice({
  name: "calendarList",
  initialState: {
    data: [],
    loading: false,
    error: null,
    success: false,
    addLoading: false,
    addError: null,
    addSuccess: false
  },

  reducers: {},
  extraReducers: (builder) => {
    builder
// GET
      .addCase(fetchCalendarList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCalendarList.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
        state.success = true;
      })
      .addCase(fetchCalendarList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
        state.success = false;
      })
// POST
      .addCase(createCalendarTask.pending, (state) => {
        state.addLoading = true;
        state.addError = null;
        state.addSuccess = false;
      })
      .addCase(createCalendarTask.fulfilled, (state) => {
        state.addLoading = false;
        state.addSuccess = true;
      })
      .addCase(createCalendarTask.rejected, (state, action) => {
        state.addLoading = false;
        state.addError = action.payload || "Task creation failed";
        state.addSuccess = false;
      });
  }
});

export default calendarListSlice.reducer;
