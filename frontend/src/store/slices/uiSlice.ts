import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  sidebarOpen: boolean;
  theme: "light" | "dark";
  notifications: number;
}

const initialState: UIState = {
  sidebarOpen: true,
  theme: "dark",
  notifications: 0,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload;
    },
    setTheme(state, action: PayloadAction<"light" | "dark">) {
      state.theme = action.payload;
    },
    setNotificationCount(state, action: PayloadAction<number>) {
      state.notifications = action.payload;
    },
  },
});

export const { toggleSidebar, setSidebarOpen, setTheme, setNotificationCount } = uiSlice.actions;
export default uiSlice.reducer;
