import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/courses';

const initialState = {
  courses: [],
  totalCourses: 0,
  totalPages: 1,
  currentPage: 1,
  activeCourse: null,
  activeModules: [],
  activeReviews: [],
  enrolledCourses: [],
  wishlist: [],
  isLoading: false,
  error: null,
};

// Axios token helper
const getConfig = (token) => {
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

// Fetch all courses with queries
export const fetchCourses = createAsyncThunk(
  'courses/fetchAll',
  async (queryParams = {}, thunkAPI) => {
    try {
      const { search = '', category = 'All', difficulty = 'All', price = 'All', page = 1, showAll = false } = queryParams;
      const response = await axios.get(
        `${API_URL}?search=${search}&category=${category}&difficulty=${difficulty}&price=${price}&page=${page}&showAll=${showAll}`
      );
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Fetch a single course's curriculum
export const fetchCourseDetails = createAsyncThunk(
  'courses/fetchDetails',
  async (id, thunkAPI) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Enroll in a Course
export const enrollCourse = createAsyncThunk(
  'courses/enroll',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.post(`${API_URL}/${id}/enroll`, {}, getConfig(token));
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Add Review
export const addCourseReview = createAsyncThunk(
  'courses/addReview',
  async ({ courseId, rating, comment }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.post(`${API_URL}/${courseId}/review`, { rating, comment }, getConfig(token));
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Fetch Enrolled Courses
export const fetchEnrolledCourses = createAsyncThunk(
  'courses/fetchEnrolled',
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.get('http://localhost:5000/api/users/enrolled-courses', getConfig(token));
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Fetch Wishlist
export const fetchWishlist = createAsyncThunk(
  'courses/fetchWishlist',
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.get('http://localhost:5000/api/users/wishlist', getConfig(token));
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Toggle Wishlist
export const toggleWishlistCourse = createAsyncThunk(
  'courses/toggleWishlist',
  async (courseId, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.post(`http://localhost:5000/api/users/wishlist/${courseId}`, {}, getConfig(token));
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const courseSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    clearActiveCourse: (state) => {
      state.activeCourse = null;
      state.activeModules = [];
      state.activeReviews = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Courses
      .addCase(fetchCourses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.courses = action.payload.courses;
        state.totalCourses = action.payload.totalCourses;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Course Details
      .addCase(fetchCourseDetails.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCourseDetails.fulfilled, (state, action) => {
        state.isLoading = false;
        state.activeCourse = action.payload.course;
        state.activeModules = action.payload.modules;
        state.activeReviews = action.payload.reviews;
      })
      .addCase(fetchCourseDetails.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Enrolled Courses
      .addCase(fetchEnrolledCourses.fulfilled, (state, action) => {
        state.enrolledCourses = action.payload.courses;
      })
      // Fetch Wishlist
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.wishlist = action.payload.wishlist;
      })
      // Toggle Wishlist
      .addCase(toggleWishlistCourse.fulfilled, (state, action) => {
        // Find if in wishlist and remove, or add (handled locally to prevent full fetch refetches)
        state.isLoading = false;
      });
  },
});

export const { clearActiveCourse } = courseSlice.actions;
export default courseSlice.reducer;
