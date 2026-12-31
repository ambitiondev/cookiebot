import { useCookiebot } from "@ambitiondev/react-cookiebot";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { CookiesPage, HomePage } from "../../../../react/sandboxes/shared/pages";
import "../../../../react/sandboxes/shared/style.css";

function App() {
  const [language, setLanguage] = useState("en");
  const [page, setPage] = useState("home");

  // Lets the banner of the Vite plugin follow the language of the page
  useCookiebot();

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${page === "home" ? "Home" : "Cookies"} - React + Vite sandbox`;
  }, [language, page]);

  return (
    <>
      <nav lang="en">
        <strong>React + Vite ({language})</strong>
        <button type="button" onClick={() => setPage("home")}>
          Home
        </button>
        <button type="button" onClick={() => setPage("cookies")}>
          Cookies
        </button>
        <button type="button" onClick={() => setLanguage("en")}>
          English
        </button>
        <button type="button" lang="nl" onClick={() => setLanguage("nl")}>
          Nederlands
        </button>
      </nav>
      {page === "home" ? <HomePage /> : <CookiesPage language={language} />}
    </>
  );
}

const element = document.getElementById("app");

if (element) {
  createRoot(element).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
