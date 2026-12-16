import { Button, IconButton, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { updatePageState } from "../redux/slicePage";
import { ContentCopy } from "@mui/icons-material";
import MuTakoz from "./mutakoz";
import { KEY_LOCALSTORAGE } from "../redux/store";
import { ROUTE_PREFIX } from "../utils/constants";

export default function MuImportExport() {
  const dispatch = useDispatch();
  const [appData, setAppData] = useState("");
  const [hint, setHint] = useState("");

  useEffect(() => {
    dispatch(
      updatePageState({
        navItems: [],
        title: "import export",
      })
    );
  }, [dispatch]);

  useEffect(() => {
    const localAppData = localStorage.getItem(KEY_LOCALSTORAGE) || "{}";
    setAppData(JSON.stringify(JSON.parse(localAppData), null, 2));
  }, []);

  return (
    <div>
      <div className="flex justify-end">
        <IconButton
          aria-label="Copy app data"
          onClick={() => {
            navigator.clipboard.writeText(appData);
          }}
        >
          <ContentCopy />
        </IconButton>
      </div>

      <TextField
        label="App Data"
        multiline
        rows={20}
        value={appData}
        onChange={(event) => {
          setAppData(event.target.value);
        }}
        className="w-full pt-5"
      />

      <MuTakoz />
      {hint ? <div className="pb-3">{hint}</div> : null}
      <Button
        className="w-full"
        variant="contained"
        onClick={() => {
          try {
            const parsed = JSON.parse(appData);
            if (!parsed || typeof parsed !== "object") {
              setHint("That data is not an object.");
              return;
            }
            localStorage.setItem(KEY_LOCALSTORAGE, JSON.stringify(parsed));
            sessionStorage.clear();
            window.location.href = `${ROUTE_PREFIX}/`;
          } catch (error) {
            setHint("Could not read that data.");
          }
        }}
      >
        Save
      </Button>
    </div>
  );
}
