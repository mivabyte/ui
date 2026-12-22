import * as React from "react"
import { renderToString } from "react-dom/server"
import { act, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { useIsMobile } from "../../src/hooks/use-mobile.js"
import { useDirection } from "../../src/hooks/use-direction.js"
import { DirectionProvider } from "../../src/components/ui/direction.js"

const realMatchMedia = window.matchMedia

afterEach(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: realMatchMedia,
  })
  vi.restoreAllMocks()
})

/** Installs a controllable matchMedia mock; returns a driver for the query. */
function mockMatchMedia(initialMatches: boolean) {
  let current = initialMatches
  const listeners = new Set<() => void>()
  const addEventListener = vi.fn((_type: string, cb: () => void) => {
    listeners.add(cb)
  })
  const removeEventListener = vi.fn((_type: string, cb: () => void) => {
    listeners.delete(cb)
  })
  const mql = {
    get matches() {
      return current
    },
    media: "(max-width: 767px)",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener,
    removeEventListener,
    dispatchEvent: vi.fn(),
  }
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn(() => mql),
  })
  return {
    mql,
    setMatches(next: boolean) {
      current = next
      ;[...listeners].forEach((cb) => cb())
    },
  }
}

function MobileProbe() {
  const isMobile = useIsMobile()
  return <div data-testid="mobile-probe">{String(isMobile)}</div>
}

function DirProbe() {
  const dir = useDirection()
  return <div data-testid="dir-probe">{dir}</div>
}

describe("useIsMobile", () => {
  it("returns false on desktop widths", () => {
    mockMatchMedia(false)
    render(<MobileProbe />)
    expect(screen.getByTestId("mobile-probe")).toHaveTextContent("false")
  })

  it("returns true on mobile widths", () => {
    mockMatchMedia(true)
    render(<MobileProbe />)
    expect(screen.getByTestId("mobile-probe")).toHaveTextContent("true")
  })

  it("reacts to media query change events", () => {
    const driver = mockMatchMedia(false)
    render(<MobileProbe />)
    expect(screen.getByTestId("mobile-probe")).toHaveTextContent("false")
    act(() => {
      driver.setMatches(true)
    })
    expect(screen.getByTestId("mobile-probe")).toHaveTextContent("true")
    act(() => {
      driver.setMatches(false)
    })
    expect(screen.getByTestId("mobile-probe")).toHaveTextContent("false")
  })

  it("subscribes on mount and unsubscribes on unmount", () => {
    const driver = mockMatchMedia(false)
    const { unmount } = render(<MobileProbe />)
    expect(driver.mql.addEventListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function)
    )
    const listener = driver.mql.addEventListener.mock.calls[0][1]
    unmount()
    expect(driver.mql.removeEventListener).toHaveBeenCalledWith(
      "change",
      listener
    )
  })

  it("returns false from getServerSnapshot (SSR)", () => {
    mockMatchMedia(true)
    const html = renderToString(<MobileProbe />)
    expect(html).toContain("false")
  })
})

describe("useDirection", () => {
  it("defaults to LTR without a provider", () => {
    render(<DirProbe />)
    expect(screen.getByTestId("dir-probe")).toHaveTextContent("ltr")
  })

  it("provides the configured direction", () => {
    const { rerender } = render(
      <DirectionProvider dir="ltr">
        <DirProbe />
      </DirectionProvider>
    )
    expect(screen.getByTestId("dir-probe")).toHaveTextContent("ltr")
    rerender(
      <DirectionProvider dir="rtl">
        <DirProbe />
      </DirectionProvider>
    )
    expect(screen.getByTestId("dir-probe")).toHaveTextContent("rtl")
  })

  it("supports nested providers with independent values", () => {
    render(
      <DirectionProvider dir="ltr">
        <DirProbe />
        <DirectionProvider dir="rtl">
          <DirProbe />
        </DirectionProvider>
      </DirectionProvider>
    )
    const probes = screen.getAllByTestId("dir-probe")
    expect(probes).toHaveLength(2)
    expect(probes[0]).toHaveTextContent("ltr")
    expect(probes[1]).toHaveTextContent("rtl")
  })
})
