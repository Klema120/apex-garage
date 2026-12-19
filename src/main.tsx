import { createRoot, hydrateRoot } from "react-dom/client";
import { Page } from "./Page";
import "./style.css";
const root = document.getElementById("root")!;
if (root.hasChildNodes()) hydrateRoot(root, <Page />);
else createRoot(root).render(<Page />);
