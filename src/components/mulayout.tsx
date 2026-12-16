import { createAppTheme } from "../utils/theme";
import {
  AppBar,
  Box,
  Button,
  Container,
  CssBaseline,
  IconButton,
  Modal,
  SvgIconTypeMap,
  ThemeProvider,
  Toolbar,
  Typography,
} from "@mui/material";
import { useEffect } from "react";
import * as icons from "@mui/icons-material";
import { APP_NAME } from "../utils/constants";
import { RootState } from "../redux/store";
import { useDispatch, useSelector } from "react-redux";
import { OverridableComponent } from "@mui/material/OverridableComponent";
import { Link, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { IModal, updateModal } from "../redux/slicePage";

const iconsMap = {
  Info: icons.Info,
  Save: icons.Save,
  Add: icons.AddCircle,
  List: icons.FormatListBulleted,
  Delete: icons.Delete,
  ImportExport: icons.ImportExport,
  Settings: icons.Settings,
  Play: icons.PlayArrow,
} as Record<string, OverridableComponent<SvgIconTypeMap<{}, "svg">>>;

export interface INavItem {
  icon: string;
  link?: string;
  func?: () => void;
}

export default function MuLayout() {
  const location = useLocation();
  const pageState = useSelector((state: RootState) => state.page);
  const settings = useSelector((state: RootState) => state.settings);
  const dispatch = useDispatch();
  const playMode = /\/play\/[^/]+\/?$/.test(location.pathname);
  const muiTheme = createAppTheme(settings);

  useEffect(() => {
    document.title = pageState.title || APP_NAME;
    document.body.style.backgroundColor = settings.backgroundColor;
    document.body.style.color = settings.textColor;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", settings.backgroundColor);
    }
  }, [pageState.title, settings.backgroundColor, settings.textColor]);

  const modal = (
    <Modal
      open={Boolean(pageState.modal?.show)}
      onClose={() => {
        dispatch(updateModal({ show: false, title: "", text: "", buttons: [] }));
      }}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Container maxWidth="sm">
        <div
          className="mt-12 py-10 px-5 w-full"
          style={{
            background: settings.backgroundColor,
            color: settings.textColor,
          }}
        >
          <div id="modal-modal-title" className="text-lg font-bold">
            {pageState.modal?.title}
          </div>
          <div id="modal-modal-description" className="pt-4 text-base">
            {pageState.modal?.text}
          </div>
          <div className="flex justify-end pt-6">
            {(pageState.modal?.buttons ?? []).map((button, index) => (
              <Button
                key={`modal_button_${index}`}
                variant="outlined"
                onClick={button.func}
                sx={{
                  ml: 1,
                  color: settings.textColor,
                  borderColor: settings.textColor,
                }}
              >
                {button.label}
              </Button>
            ))}
          </div>
        </div>
      </Container>
    </Modal>
  );

  if (playMode) {
    return (
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        {modal}
        <Box
          sx={{
            height: "100dvh",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            bgcolor: settings.backgroundColor,
            color: settings.textColor,
          }}
        >
          <Outlet />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <AppBar
        sx={{
          boxShadow: 0,
          bgcolor: settings.backgroundColor,
          color: settings.textColor,
        }}
      >
        <Container maxWidth="sm">
          {modal}
          <Toolbar disableGutters>
            <Link className="grow" to="./">
              <Typography
                className="underline decoration-4 decoration-yellow-300"
                variant="h4"
                fontWeight="bold"
              >
                {APP_NAME}.
              </Typography>
            </Link>
            <Box>
              {pageState.navItems.map((item: INavItem, index: number) => {
                const IconClass = iconsMap[item.icon] || icons.QuestionMark;
                if (item.link) {
                  return (
                    <Link key={`nav_button_${index}`} to={item.link}>
                      <IconButton aria-label={item.icon}>
                        <IconClass sx={{ color: settings.textColor }} />
                      </IconButton>
                    </Link>
                  );
                }
                if (item.func) {
                  return (
                    <IconButton
                      key={`nav_button_${index}`}
                      aria-label={item.icon}
                      onClick={item.func}
                    >
                      <IconClass sx={{ color: settings.textColor }} />
                    </IconButton>
                  );
                }
                return null;
              })}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: settings.backgroundColor,
          color: settings.textColor,
        }}
      >
        <Container maxWidth="sm" className="min-h-screen pt-20 pb-10">
          <motion.div
            key={location.pathname}
            initial={{ y: 8 }}
            animate={{ y: 0 }}
            transition={{ type: "tween", ease: "linear", duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
}
