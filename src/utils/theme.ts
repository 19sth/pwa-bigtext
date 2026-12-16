import { createTheme } from "@mui/material";
import { ThemeMode } from "./colors";

export interface AppThemeInput {
  mode: ThemeMode;
  textColor: string;
  backgroundColor: string;
}

const theme = createTheme({
  palette: {
    primary: {
      main: "#333",
    },
    secondary: {
      main: "#fff",
    },
  },
});

export function createAppTheme(settings: AppThemeInput) {
  return createTheme({
    palette: {
      mode: settings.mode,
      primary: {
        main: settings.mode === "dark" ? "#f4f4f4" : "#222222",
      },
      secondary: {
        main: "#fde047",
      },
      background: {
        default: settings.backgroundColor,
        paper: settings.backgroundColor,
      },
      text: {
        primary: settings.textColor,
        secondary: settings.textColor,
      },
    },
    typography: {
      fontSize: 16,
      button: {
        textTransform: "none",
        fontWeight: 700,
        fontSize: "1rem",
      },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            minHeight: 48,
          },
        },
      },
    },
  });
}

export default theme;
