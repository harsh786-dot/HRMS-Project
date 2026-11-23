import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchJobs = createAsyncThunk(
    "jobs/fetchJobs",
    async (params = {}, { rejectWithValue }) => {
        try {
            const response = await axios.get("/api/jobs/", {
                params
            });
            console.log("Jobs Data:", response.data);
            return response.data.results || response.data.jobs || response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const addJob = createAsyncThunk(
    "jobs/addJob",
    async (jobData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                "/api/jobs/",
                jobData
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const updateJob = createAsyncThunk(
    "jobs/updateJob",
    async ({ id, jobData }, { rejectWithValue }) => {
        try {
            const response = await axios.patch(
                `/api/jobs/${id}/`,
                jobData
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const deleteJob = createAsyncThunk(
    "jobs/deleteJob",
    async (id, { rejectWithValue }) => {
        try {
            await axios.delete(`/api/jobs/${id}/`);
            return id;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

const initialState = {
    jobs: [],
    loading: false,
    error: null,
    success: false
};

const jobsSlice = createSlice({
    name: "jobs",
    initialState,

    reducers: {
        clearJobSuccess: (state) => {
            state.success = false;
        }
    },
    extraReducers: (builder) => {
        // GET JOBS
        builder
            .addCase(fetchJobs.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchJobs.fulfilled, (state, action) => {
                state.loading = false;
                state.jobs = Array.isArray(action.payload)
                    ? action.payload
                    : [];
            })
            .addCase(fetchJobs.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // ADD JOB
        builder
            .addCase(addJob.pending, (state) => {
                state.loading = true;
                state.success = false;
            })
            .addCase(addJob.fulfilled, (state) => {
                state.loading = false;
                state.success = true;
            })
            .addCase(addJob.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
        // UPDATE JOB
        builder
            .addCase(updateJob.pending, (state) => {
                state.loading = true;
            })

            .addCase(updateJob.fulfilled, (state) => {
                state.loading = false;
                state.success = true;
            })

            .addCase(updateJob.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
        // DELETE JOB
        builder
            .addCase(deleteJob.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteJob.fulfilled, (state, action) => {
                state.loading = false;

                state.jobs = state.jobs.filter(
                    (job) => job.id !== action.payload
                );
            })
            .addCase(deleteJob.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});
export const { clearJobSuccess } = jobsSlice.actions;
export default jobsSlice.reducer;
