
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchWorkStatus = createAsyncThunk(
  "workStatus/fetchWorkStatus",
  async (_, { rejectWithValue }) => {
    try {
      const token = sessionStorage.getItem("access");

      if (!token) {
        return rejectWithValue("Authentication token not found");
      }
      const response = await axios.get(
        "/api/dashboard/today-attendance/?page=1",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("WORK STATUS:", response.data);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Unable to fetch work status"
      );
    }
  }
);

const WorkStatusSlice = createSlice({
  name: "workStatus",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },

  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchWorkStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default WorkStatusSlice.reducer;
