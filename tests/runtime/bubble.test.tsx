import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Bubble } from "../../src/components/ui/bubble"

describe("Bubble", () => {
  it("renders children text", () => {
    render(<Bubble>Hello</Bubble>)
    expect(screen.getByText("Hello")).toBeInTheDocument()
  })

  it("defaults to received variant styling", () => {
    render(<Bubble>Hi</Bubble>)
    const el = screen.getByText("Hi")
    expect(el.className).toContain("bg-muted")
    expect(el.className).toContain("rounded-bl-sm")
  })

  it("applies sent variant styling", () => {
    render(<Bubble variant="sent">Sent msg</Bubble>)
    const el = screen.getByText("Sent msg")
    expect(el.className).toContain("bg-primary")
    expect(el.className).toContain("text-primary-foreground")
    expect(el.className).toContain("ml-auto")
    expect(el.className).toContain("rounded-br-sm")
  })

  it("applies received variant styling explicitly", () => {
    render(<Bubble variant="received">Recv</Bubble>)
    const el = screen.getByText("Recv")
    expect(el.className).toContain("bg-muted")
    expect(el.className).toContain("text-muted-foreground")
  })

  it("merges custom className on the bubble div", () => {
    render(<Bubble className="extra-bubble">X</Bubble>)
    const el = screen.getByText("X")
    expect(el.className).toContain("extra-bubble")
    expect(el.className).toContain("rounded-2xl")
  })

  it("renders as a div", () => {
    render(<Bubble>Div check</Bubble>)
    expect(screen.getByText("Div check").tagName).toBe("DIV")
  })

  it("forwards extra HTML attributes", () => {
    render(
      <Bubble data-testid="bub" title="tip">
        Attrs
      </Bubble>
    )
    expect(screen.getByTestId("bub")).toHaveAttribute("title", "tip")
  })

  it("keeps base layout classes regardless of variant", () => {
    render(<Bubble variant="sent">Base</Bubble>)
    const el = screen.getByText("Base")
    expect(el.className).toContain("flex")
    expect(el.className).toContain("max-w-[85%]")
  })

  it("renders empty without crashing", () => {
    const { container } = render(<Bubble data-testid="empty-bub" />)
    expect(screen.getByTestId("empty-bub")).toBeInTheDocument()
    expect(container.textContent).toBe("")
  })

  it("sent and received differ in alignment classes", () => {
    const { unmount } = render(<Bubble variant="sent">A</Bubble>)
    expect(screen.getByText("A").className).toContain("ml-auto")
    unmount()
    render(<Bubble variant="received">B</Bubble>)
    expect(screen.getByText("B").className).not.toContain("ml-auto")
  })
})
