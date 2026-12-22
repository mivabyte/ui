import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"
import { render, screen } from "@testing-library/react"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import { ScrollArea, ScrollBar } from "../../src/components/ui/scroll-area.js"

describe("ScrollArea", () => {
  it("renders children inside the viewport", () => {
    render(
      <ScrollArea className="h-40">
        <p>Scrollable paragraph one</p>
        <p>Scrollable paragraph two</p>
      </ScrollArea>
    )
    expect(screen.getByText("Scrollable paragraph one")).toBeInTheDocument()
    expect(screen.getByText("Scrollable paragraph two")).toBeInTheDocument()
  })

  it("applies the base layout classes and merges className", () => {
    const { container } = render(
      <ScrollArea className="custom-scroll">
        <p>Content</p>
      </ScrollArea>
    )
    const root = container.firstChild as HTMLElement
    expect(root).toHaveClass("relative", "overflow-hidden", "custom-scroll")
  })

  it("renders a vertical scrollbar by default", () => {
    const { container } = render(
      <ScrollArea type="always">
        <p>Content</p>
      </ScrollArea>
    )
    const bar = container.querySelector('[data-orientation="vertical"]')
    expect(bar).toBeInTheDocument()
  })

  it("supports a horizontal scrollbar with orientation classes", () => {
    render(
      <ScrollAreaPrimitive.Root type="always">
        <ScrollAreaPrimitive.Viewport>
          <p>Wide content</p>
        </ScrollAreaPrimitive.Viewport>
        <ScrollBar orientation="horizontal" />
      </ScrollAreaPrimitive.Root>
    )
    const bar = document.querySelector('[data-orientation="horizontal"]')
    expect(bar).toBeInTheDocument()
    expect(bar).toHaveClass("h-2.5")
  })

  it("merges custom className on the scrollbar", () => {
    render(
      <ScrollAreaPrimitive.Root type="always">
        <ScrollAreaPrimitive.Viewport>
          <p>Content</p>
        </ScrollAreaPrimitive.Viewport>
        <ScrollBar className="custom-bar" />
      </ScrollAreaPrimitive.Root>
    )
    expect(document.querySelector('[data-orientation="vertical"]')).toHaveClass(
      "custom-bar"
    )
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <ScrollArea className="h-40">
        <p>Scrollable content for auditing</p>
      </ScrollArea>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
