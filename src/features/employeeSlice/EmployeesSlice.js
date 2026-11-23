import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchEmployees = createAsyncThunk(
  'employees/fetchEmployees',
  async (_, { rejectWithValue }) => {
    try {
      let url = '/api/employees/';
      let allEmployees = [];
      while (url) {
        const response = await axios.get(url);
        allEmployees = [
          ...allEmployees,
          ...response.data.results
        ];
        if (response.data.next) {
          const nextPage = new URL(
            response.data.next
          ).search;
          url = `/api/employees/${nextPage}`;
        } else {
          url = null;
        }
      }
      return allEmployees;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  }
);


export const addEmployee = createAsyncThunk(
    'employees/addEmployee',
    async (employeeData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                '/api/employees/',
                employeeData
            );
            console.log("Employee Added:", response.data);
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const updateEmployee = createAsyncThunk(
    'employees/updateEmployee',
    async ({ id, employeeData }, { rejectWithValue }) => {
        try {
            const response = await axios.put(
                `/api/employees/${id}/`,
                employeeData
            );
            console.log("Employee Updated:", response.data);
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const deleteEmployee = createAsyncThunk(
    'employees/deleteEmployee',
    async (id, { rejectWithValue }) => {
        try {
            await axios.delete(`/api/employees/${id}/`);
            console.log("Employee Deleted:", id);
            return id;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

const EmployeesSlice = createSlice({
    name: 'employees',
    initialState: {
        data: [],
        loading: false,
        error: null
    },

    reducers: {},
    extraReducers: (builder) => {
        builder
            // GET
            .addCase(fetchEmployees.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEmployees.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchEmployees.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // POST
            .addCase(addEmployee.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addEmployee.fulfilled, (state, action) => {
                state.loading = false;
                state.data.push(action.payload);
            })
            .addCase(addEmployee.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // PUT
            .addCase(updateEmployee.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateEmployee.fulfilled, (state, action) => {
                state.loading = false;

                const index = state.data.findIndex(
                    (employee) => employee.id === action.payload.id
                );

                if (index !== -1) {
                    state.data[index] = action.payload;
                }
            })
            .addCase(updateEmployee.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // DELETE
            .addCase(deleteEmployee.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteEmployee.fulfilled, (state, action) => {
                state.loading = false;

                state.data = state.data.filter(
                    (employee) => employee.id !== action.payload
                );
            })
            .addCase(deleteEmployee.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export default EmployeesSlice.reducer;
