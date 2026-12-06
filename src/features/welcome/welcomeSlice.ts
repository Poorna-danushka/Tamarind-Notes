import { createSlice } from '@reduxjs/toolkit';

type WelcomeState = {
  sampleNoteExpanded: boolean;
};

const initialState: WelcomeState = { sampleNoteExpanded: false };

const welcomeSlice = createSlice({
  name: 'welcome',
  initialState,
  reducers: {
    toggleSampleNote(state) {
      state.sampleNoteExpanded = !state.sampleNoteExpanded;
    },
  },
});

export const { toggleSampleNote } = welcomeSlice.actions;
export default welcomeSlice.reducer;
