import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "ui/styles.css"
import { App } from "./App"
import { KeyboardTestbed } from "./KeyboardTestbed"

const root = document.getElementById("root")

if (!root) {
  throw new Error("Missing #root element")
}

const suite = new URLSearchParams(window.location.search).get("suite")

createRoot(root).render(
  <StrictMode>
    {suite === "keyboard" ? <KeyboardTestbed /> : <App />}
  </StrictMode>
)
