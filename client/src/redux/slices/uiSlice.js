import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Load dark mode state from localStorage
const storedDarkMode = localStorage.getItem('darkMode') === 'true';

const initialState = {
  darkMode: storedDarkMode,
  notifications: [],
  unreadNotificationsCount: 0,
};

const getConfig = (token) => {
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

// Fetch User Notifications
export const fetchNotifications = createAsyncThunk(
  'ui/fetchNotifications',
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.get('http://localhost:5000/api/users/notifications', getConfig(token));
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Mark Notification as Read
export const readNotification = createAsyncThunk(
  'ui/readNotification',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.put(`http://localhost:5000/api/users/notifications/${id}/read`, {}, getConfig(token));
      thunkAPI.dispatch(fetchNotifications());
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.notifications = action.payload.notifications;
        state.unreadNotificationsCount = action.payload.notifications.filter(n => !n.isRead).length;
      });
  },
});

export const { toggleDarkMode } = uiSlice.actions;
export default uiSlice.reducer;
