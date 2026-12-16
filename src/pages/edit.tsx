import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { Button, TextField, Typography } from "@mui/material";
import { updateModal, updatePageState } from "../redux/slicePage";
import { deleteText, saveText } from "../redux/sliceTexts";
import { RootState } from "../redux/store";
import { ROUTE_PREFIX } from "../utils/constants";
import { splitTextIntoWords } from "../utils/fitWords";
import MuTakoz from "../components/mutakoz";

export default function Edit() {
  const { id } = useParams();
  const numericId = id == null ? null : Number(id);
  const texts = useSelector((state: RootState) => state.texts.texts);
  const existing = texts.find((text) => text.id === numericId);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [title, setTitle] = useState(existing?.title ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  const [hint, setHint] = useState("");
  const draftRef = useRef({ title, body });
  draftRef.current = { title, body };
  const textsRef = useRef(texts);
  textsRef.current = texts;

  const persist = (draft: { title: string; body: string }): number | null => {
    const words = splitTextIntoWords(draft.body);
    if (words.length === 0) {
      setHint("Type or paste some text first.");
      return null;
    }
    const nextTitle = draft.title.trim() || words.slice(0, 8).join(" ");
    const idToSave =
      existing != null
        ? existing.id
        : texts.reduce((max, text) => Math.max(max, text.id), 0) + 1;
    dispatch(
      saveText({
        id: idToSave,
        title: nextTitle,
        body: draft.body.trim(),
        updatedAt: new Date().toISOString(),
      })
    );
    setHint("");
    setTitle(nextTitle);
    return idToSave;
  };

  const saveRef = useRef<() => void>(() => undefined);
  const playRef = useRef<() => void>(() => undefined);
  saveRef.current = () => {
    const savedId = persist(draftRef.current);
    if (savedId == null) {
      return;
    }
    if (numericId !== savedId) {
      navigate(`${ROUTE_PREFIX}/edit/${savedId}`, { replace: true });
    }
  };
  playRef.current = () => {
    const savedId = persist(draftRef.current);
    if (savedId == null) {
      return;
    }
    navigate(`${ROUTE_PREFIX}/play/${savedId}`);
  };

  useEffect(() => {
    const match = textsRef.current.find((text) => text.id === numericId);
    setTitle(match?.title ?? "");
    setBody(match?.body ?? "");
    setHint("");
  }, [numericId]);

  useEffect(() => {
    dispatch(
      updatePageState({
        navItems: [
          { icon: "Save", func: () => saveRef.current() },
          { icon: "Play", func: () => playRef.current() },
        ],
        title: existing ? "Edit" : "New",
      })
    );
  }, [dispatch, existing]);

  const wordCount = splitTextIntoWords(body).length;

  const confirmDelete = () => {
    if (!existing) {
      return;
    }
    const textId = existing.id;
    dispatch(
      updateModal({
        show: true,
        title: "Delete text",
        text: "This removes the saved text from this device.",
        buttons: [
          {
            label: "Cancel",
            func: () =>
              dispatch(updateModal({ show: false, title: "", text: "", buttons: [] })),
          },
          {
            label: "Delete",
            func: () => {
              dispatch(deleteText(textId));
              dispatch(updateModal({ show: false, title: "", text: "", buttons: [] }));
              navigate(`${ROUTE_PREFIX}/`);
            },
          },
        ],
      })
    );
  };

  return (
    <div>
      <Typography variant="h5" fontWeight={700}>
        {existing ? "Edit text" : "New text"}
      </Typography>
      <MuTakoz height="1rem" />
      <TextField
        label="Title"
        variant="outlined"
        className="w-full"
        autoComplete="off"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        inputProps={{
          "data-testid": "editor-title",
          style: { fontSize: "1.25rem" },
        }}
      />
      <MuTakoz height="1rem" />
      <TextField
        label="Text"
        variant="outlined"
        className="w-full"
        multiline
        minRows={12}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        inputProps={{
          "data-testid": "editor-text",
          style: { fontSize: "1.35rem", lineHeight: 1.45 },
        }}
      />
      <div className="pt-3 text-lg">{wordCount} {wordCount === 1 ? "word" : "words"}</div>
      {hint ? <div className="pt-2 text-lg">{hint}</div> : null}
      <MuTakoz height="1.5rem" />
      <Button
        variant="contained"
        className="w-full"
        data-testid="save-text"
        onClick={() => saveRef.current()}
      >
        Save
      </Button>
      <MuTakoz height="0.75rem" />
      <Button
        variant="outlined"
        className="w-full"
        data-testid="play-text"
        onClick={() => playRef.current()}
      >
        Play
      </Button>
      {existing ? (
        <>
          <MuTakoz height="0.75rem" />
          <Button variant="outlined" className="w-full" color="inherit" onClick={confirmDelete}>
            Delete
          </Button>
        </>
      ) : null}
    </div>
  );
}
