import { Action, Dispatch, configureStore } from "@reduxjs/toolkit";
import pageReducer from "./slicePage";
import textsReducer, { isSavedText, SavedText } from "./sliceTexts";
import settingsReducer, { normalizeSettings } from "./sliceSettings";

export const KEY_LOCALSTORAGE = "app-state-bigtext";

function removeNonSerializable(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map((item) => removeNonSerializable(item));
  }
  if (obj && typeof obj === "object") {
    const newObj: Record<string, any> = {};
    for (const key in obj) {
      newObj[key] = removeNonSerializable(obj[key]);
    }
    return newObj;
  }
  try {
    JSON.stringify(obj);
    return obj;
  } catch (error) {
    return null;
  }
}

const localStorageMiddleware = ({ getState }: { getState: () => any }) => {
  return (next: Dispatch) => (action: Action) => {
    const result = next(action);
    const state = removeNonSerializable({ ...getState() });
    localStorage.setItem(KEY_LOCALSTORAGE, JSON.stringify(state));
    return result;
  };
};

const reHydrateStore = (): any => {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY_LOCALSTORAGE) || "{}");
    if (!parsed || typeof parsed !== "object") {
      return undefined;
    }
    const preloaded: { page?: any; texts?: any; settings?: any } = {};
    if (parsed.page && typeof parsed.page === "object") {
      preloaded.page = {
        navItems: [],
        title: typeof parsed.page.title === "string" ? parsed.page.title : "",
        modal: { show: false, title: "", text: "", buttons: [] },
      };
    }
    if (parsed.texts && typeof parsed.texts === "object" && Array.isArray(parsed.texts.texts)) {
      preloaded.texts = {
        texts: parsed.texts.texts.filter(isSavedText).map((text: SavedText) => ({
          id: text.id,
          title: text.title,
          body: text.body,
          updatedAt: typeof text.updatedAt === "string" ? text.updatedAt : "",
        })),
      };
    }
    if (parsed.settings && typeof parsed.settings === "object") {
      preloaded.settings = normalizeSettings(parsed.settings);
    }
    return preloaded;
  } catch (error) {
    return undefined;
  }
};

export const store = configureStore({
  reducer: {
    page: pageReducer,
    texts: textsReducer,
    settings: settingsReducer,
  },
  preloadedState: reHydrateStore(),
  middleware: (getDefaultMiddleware: any) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(localStorageMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
