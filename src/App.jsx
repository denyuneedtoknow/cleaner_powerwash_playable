import { useEffect } from "react";
import "./styles.css";
import openStore from "../builder/openStoreScript";
import PlayableContainer from "./components/PlayableContainer/PlayableContainer";
import localizationMap from "./locales";
import cleanerLogo from "../public/images/cleaner_logo.png";
import gmailLogo from "../public/images/gmail_logo.svg";
import pointer from "../public/images/pointer.png";

const lang = language || "en";
// const lang = "sp"
const s = localizationMap.get(lang) || localizationMap.get("en");
const AUTO_REDIRECT_MS = 10000;

export default function App() {
 
}
