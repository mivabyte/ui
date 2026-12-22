import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Kbd } from "../../src/components/ui/kbd"

describe("Kbd", () => {
  it("renders key text inside a div", () => {
    render(<Kbd data-testid="kbd">⌘</Kbd>)
    const kbd = screen.getByTestId("kbd")
    expect(kbd.tagName).toBe("DIV")
    expect(kbd).toHaveTextContent("⌘")
  })

  it("applies base keycap styles", () => {
    render(<Kbd data-testid="kbd">K</Kbd>)
    const kbd = screen.getByTestId("kbd")
    expect(kbd.className).toContain("inline-flex")
    expect(kbd.className).toContain("font-mono")
    expect(kbd.className).toContain("rounded")
    expect(kbd.className).toContain("border-border")
  })

  it("merges custom className without dropping base styles", () => {
    render(
      <Kbd data-testid="kbd" className="custom-kbd">
        K
      </Kbd>
    )
    const kbd = screen.getByTestId("kbd")
    expect(kbd.className).toContain("custom-kbd")
    expect(kbd.className).toContain("font-mono")
  })

  it("renders multi-key combinations", () => {
    render(
      <Kbd data-testid="kbd">
        <span>Ctrl</span>
        <span>+</span>
        <span>C</span>
      </Kbd>
    )
    expect(screen.getByTestId("kbd")).toHaveTextContent("Ctrl+C")
  })

  it("passes through extra props such as title", () => {
    render(
      <Kbd data-testid="kbd" title="Command key">
        ⌘
      </Kbd>
    )
    expect(screen.getByTestId("kbd")).toHaveAttribute("title", "Command key")
  })

  it("renders an empty keycap when given no children", () => {
    render(<Kbd data-testid="kbd" />)
    const kbd = screen.getByTestId("kbd")
    expect(kbd).toBeInTheDocument()
    expect(kbd).toBeEmptyDOMElement()
  })
})
