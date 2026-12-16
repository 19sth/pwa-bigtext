import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import Main from "./pages/main";
import MuLayout from "./components/mulayout";
import MuImportExport from "./components/muimportexport";
import Edit from "./pages/edit";
import Play from "./pages/play";
import Settings from "./pages/settings";
import { ROUTE_PREFIX } from "./utils/constants";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={`${ROUTE_PREFIX}/`} replace />} />
        <Route path={`${ROUTE_PREFIX}/`} element={<MuLayout />}>
          <Route index element={<Main />} />
          <Route path="importexport" element={<MuImportExport />} />
          <Route path="edit" element={<Edit />} />
          <Route path="edit/:id" element={<Edit />} />
          <Route path="play/:id" element={<Play />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
