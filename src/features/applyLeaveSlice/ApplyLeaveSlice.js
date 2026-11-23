import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchLeaveType = createAsyncThunk(
    'leaveType/fetchLeaveType',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                '/api/employees/leave-balance/9/'
            );
            console.log("Leave GET Response:", response.data);
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

const LeaveTypeSlice = createSlice({
    name: 'leaveType',
    initialState: {
        data: [],
        loading: false,
        error: null
    },

    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchLeaveType.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLeaveType.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchLeaveType.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
    }
});

export default LeaveTypeSlice.reducer;