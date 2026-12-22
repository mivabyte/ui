import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach, vi } from "vitest"

afterEach(() => cleanup())

afterEach(() => {
  // Sidebar persistence uses a document cookie (global mutable state).
  // Expire it between tests so suites stay isolated regardless of order.
  document.cookie = "sidebar_state=; path=/; max-age=0"
})

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock

class IntersectionObserverMock {
  root = null
  rootMargin = ""
  thresholds = []
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

globalThis.IntersectionObserver = IntersectionObserverMock as any

if (!window.HTMLElement.prototype.scrollIntoView) {
  window.HTMLElement.prototype.scrollIntoView = vi.fn()
}

// Radix overlays (Select, Drawer) use the Pointer Capture API, which jsdom
// does not implement. Provide minimal no-op shims centrally so individual
// suites do not need per-file workarounds.
if (typeof window.HTMLElement.prototype.hasPointerCapture !== "function") {
  window.HTMLElement.prototype.hasPointerCapture = () => false
}
if (typeof window.HTMLElement.prototype.setPointerCapture !== "function") {
  window.HTMLElement.prototype.setPointerCapture = () => {}
}
if (typeof window.HTMLElement.prototype.releasePointerCapture !== "function") {
  window.HTMLElement.prototype.releasePointerCapture = () => {}
}
