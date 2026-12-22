import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { MessageScroller } from "../../src/components/ui/message-scroller"
import { Message } from "../../src/components/ui/message"

describe("MessageScroller", () => {
  it("renders children inside a scroll viewport", () => {
    const { container } = render(
      <MessageScroller data-testid="scroller">
        <p>First message</p>
        <p>Second message</p>
      </MessageScroller>
    )
    expect(screen.getByTestId("scroller")).toBeInTheDocument()
    expect(screen.getByText("First message")).toBeInTheDocument()
    expect(screen.getByText("Second message")).toBeInTheDocument()
    expect(
      container.querySelector("[data-radix-scroll-area-viewport]")
    ).not.toBeNull()
  })

  it("composes with Message date rows", () => {
    const date = new Date(2024, 0, 15, 12, 0, 0)
    render(
      <MessageScroller data-testid="scroller">
        <Message date={date} />
      </MessageScroller>
    )
    expect(screen.getByTestId("scroller")).toHaveTextContent(
      date.toLocaleDateString()
    )
  })

  it("applies base scroller dimensions", () => {
    render(<MessageScroller data-testid="scroller" />)
    const scroller = screen.getByTestId("scroller")
    expect(scroller.className).toContain("h-[500px]")
    expect(scroller.className).toContain("w-full")
    expect(scroller.className).toContain("rounded-md")
  })

  it("merges custom className without dropping base styles", () => {
    render(
      <MessageScroller data-testid="scroller" className="custom-scroller" />
    )
    const scroller = screen.getByTestId("scroller")
    expect(scroller.className).toContain("custom-scroller")
    expect(scroller.className).toContain("h-[500px]")
  })

  it("passes through scroll-area props", () => {
    render(
      <MessageScroller
        data-testid="scroller"
        type="always"
        scrollHideDelay={100}
      />
    )
    expect(screen.getByTestId("scroller")).toBeInTheDocument()
  })

  it("renders an empty viewport when given no children", () => {
    const { container } = render(<MessageScroller data-testid="scroller" />)
    expect(screen.getByTestId("scroller")).toBeInTheDocument()
    expect(
      container.querySelector("[data-radix-scroll-area-viewport]")
    ).not.toBeNull()
  })
})
