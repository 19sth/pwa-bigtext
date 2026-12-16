import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateModal, updatePageState } from "../redux/slicePage";
import { Button, IconButton, List, ListItemButton, ListItemText } from "@mui/material";
import { Delete, PlayArrow } from "@mui/icons-material";
import { Link } from "react-router-dom";
import { RootState } from "../redux/store";
import { deleteText, SavedText } from "../redux/sliceTexts";
import { splitTextIntoWords } from "../utils/fitWords";
import MuTakoz from "../components/mutakoz";

export default function Main() {
  const texts = useSelector((state: RootState) => state.texts.texts);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(
      updatePageState({
        navItems: [
          { icon: "Add", link: "./edit" },
          { icon: "Settings", link: "./settings" },
          { icon: "ImportExport", link: "./importexport" },
        ],
        title: "",
      })
    );
  }, [dispatch]);

  const confirmDelete = (text: SavedText) => {
    dispatch(
      updateModal({
        show: true,
        title: "Delete text",
        text: `Remove “${text.title}” from this device?`,
        buttons: [
          {
            label: "Cancel",
            func: () =>
              dispatch(updateModal({ show: false, title: "", text: "", buttons: [] })),
          },
          {
            label: "Delete",
            func: () => {
              dispatch(deleteText(text.id));
              dispatch(updateModal({ show: false, title: "", text: "", buttons: [] }));
            },
          },
        ],
      })
    );
  };

  const ordered = [...texts].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));

  return (
    <div>
      <div className="text-2xl font-bold pb-2">Saved texts</div>
      {ordered.length === 0 ? (
        <div>
          <div className="text-xl pb-4">No saved texts yet.</div>
          <Button component={Link} to="./edit" variant="contained" className="w-full">
            New text
          </Button>
        </div>
      ) : (
        <List data-testid="saved-list">
          {ordered.map((text) => {
            const count = splitTextIntoWords(text.body).length;
            return (
              <div key={`text_item_${text.id}`} className="flex items-center">
                <ListItemButton component={Link} to={`./edit/${text.id}`} className="grow">
                  <ListItemText
                    primary={text.title}
                    secondary={`${count} ${count === 1 ? "word" : "words"}`}
                    primaryTypographyProps={{ fontSize: "1.25rem", fontWeight: 700 }}
                    secondaryTypographyProps={{ fontSize: "1rem" }}
                  />
                </ListItemButton>
                <IconButton
                  component={Link}
                  to={`./play/${text.id}`}
                  aria-label={`Play ${text.title}`}
                >
                  <PlayArrow sx={{ fontSize: 32 }} />
                </IconButton>
                <IconButton
                  aria-label={`Delete ${text.title}`}
                  onClick={() => confirmDelete(text)}
                >
                  <Delete sx={{ fontSize: 30 }} />
                </IconButton>
              </div>
            );
          })}
        </List>
      )}
      <MuTakoz height="1rem" />
    </div>
  );
}
