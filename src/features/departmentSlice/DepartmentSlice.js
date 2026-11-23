import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchDepartment = createAsyncThunk(
    "department/fetchDepartment",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get("/api/employees/departments/");
            console.log("Department API Response:", response.data);
            const result =
                response.data.departments ||
                response.data.results ||
                response.data.data ||
                response.data;
            return Array.isArray(result) ? result : [];
        } catch (error) {
            console.log("Department API Error:", error.response?.data || error.message);
            return rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

const DepartmentSlice = createSlice({
    name: 'department',
    initialState: {
        data: [],
        loading: false,
        error: null
    },
    reducers: {}, 
    extraReducers: (builder) => {
        builder
            .addCase(fetchDepartment.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDepartment.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchDepartment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export default DepartmentSlice.reducer;