import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchLeaveHistory = createAsyncThunk('LeaveHistory/fetchLeaveHistory',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get('/api/employees/5/leaves');
            console.log(response.data);
            return response.data.leaves; 
        } catch (error) {

            return rejectWithValue(error.message);
        } 
    }
);
  

const LeaveHistorySlice = createSlice({
    name: 'leaveHistory',
    initialState: {
        data: [],
        loading: false,
        error: null
    },
    reducers: {}, 
    extraReducers: (builder) => {
        builder
            .addCase(fetchLeaveHistory.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLeaveHistory.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchLeaveHistory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export default LeaveHistorySlice.reducer;