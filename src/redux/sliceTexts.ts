import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";

export interface SavedText {
  id: number;
  title: string;
  body: string;
  updatedAt: string;
}

export interface TextsState {
  texts: SavedText[];
}

export function isSavedText(value: unknown): value is SavedText {
  if (!value || typeof value !== "object") {
    return false;
  }
  const text = value as SavedText;
  return (
    typeof text.id === "number" &&
    Number.isFinite(text.id) &&
    typeof text.title === "string" &&
    typeof text.body === "string"
  );
}

const initialState: TextsState = {
  texts: [],
};

export const textsSlice = createSlice({
  name: "texts",
  initialState,
  reducers: {
    saveText: (state, action: PayloadAction<SavedText>) => {
      const incoming = action.payload;
      const index = state.texts.findIndex((text) => text.id === incoming.id);
      if (index >= 0) {
        state.texts[index] = incoming;
      } else {
        state.texts.push(incoming);
      }
    },
    deleteText: (state, action: PayloadAction<number>) => {
      state.texts = state.texts.filter((text) => text.id !== action.payload);
    },
  },
});

export const { saveText, deleteText } = textsSlice.actions;

export default textsSlice.reducer;
