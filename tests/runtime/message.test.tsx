import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Message } from "../../src/components/ui/message"

describe("Message", () => {
  it("renders an empty container when no date is given", () => {
    const { container } = render(<Message data-testid="message" />)
    const message = screen.getByTestId("message")
    expect(message).toBeInTheDocument()
    expect(message.tagName).toBe("DIV")
    expect(message.className).toContain("flex")
    expect(message).toBeEmptyDOMElement()
    expect(container.querySelector(".text-muted-foreground")).toBeNull()
  })

  it("renders a formatted date for a Date instance", () => {
    const date = new Date(2024, 0, 15, 12, 0, 0)
    render(<Message data-testid="message" date={date} />)
    expect(screen.getByTestId("message")).toHaveTextContent(
      date.toLocaleDateString()
    )
  })

  it("renders a formatted date for a date string", () => {
    const dateStr = "2024-06-01T10:00:00"
    render(<Message data-testid="message" date={dateStr} />)
    expect(screen.getByTestId("message")).toHaveTextContent(
      new Date(dateStr).toLocaleDateString()
    )
  })

  it("renders the invalid-date text for an unparseable date", () => {
    render(<Message data-testid="message" date="not-a-real-date" />)
    // Invalid Date does not throw; toLocaleDateString yields "Invalid Date".
    expect(screen.getByTestId("message")).toHaveTextContent(
      new Date("not-a-real-date").toLocaleDateString()
    )
  })

  it("renders passed children after the date block (regression: children were dropped)", () => {
    // Regression: Message spread {...props} alongside an explicit JSX child,
    // which overrode props.children. Children must render.
    render(
      <Message data-testid="message" date={new Date("2026-01-15T00:00:00Z")}>
        <p>Child content</p>
      </Message>
    )
    expect(screen.getByText("Child content")).toBeInTheDocument()
    expect(screen.getByTestId("message")).not.toBeEmptyDOMElement()
  })

  it("merges custom className without dropping base styles", () => {
    render(<Message data-testid="message" className="custom-message" />)
    const message = screen.getByTestId("message")
    expect(message.className).toContain("custom-message")
    expect(message.className).toContain("relative")
    expect(message.className).toContain("py-3")
  })

  it("passes through extra props", () => {
    render(
      <Message data-testid="message" id="msg-1" aria-label="Chat message" />
    )
    const message = screen.getByTestId("message")
    expect(message).toHaveAttribute("id", "msg-1")
    expect(message).toHaveAttribute("aria-label", "Chat message")
  })
})
