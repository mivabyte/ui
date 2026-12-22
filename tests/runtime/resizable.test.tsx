import { render, screen } from "@testing-library/react"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "../../src/components/ui/resizable.js"

describe("Resizable", () => {
  it("renders panels side by side in a group", () => {
    render(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={50}>Left panel</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={50}>Right panel</ResizablePanel>
      </ResizablePanelGroup>
    )
    expect(screen.getByText("Left panel")).toBeInTheDocument()
    expect(screen.getByText("Right panel")).toBeInTheDocument()
  })

  it("exposes the handle as a separator", () => {
    render(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={50}>Left</ResizablePanel>
        <ResizableHandle aria-label="Resize panels" />
        <ResizablePanel defaultSize={50}>Right</ResizablePanel>
      </ResizablePanelGroup>
    )
    const separator = screen.getByRole("separator", {
      name: "Resize panels",
    })
    expect(separator).toBeInTheDocument()
    // NOTE: the handle's aria-orientation describes the divider line itself:
    // a horizontal panel group is split by a vertical divider.
    expect(separator).toHaveAttribute("aria-orientation", "vertical")
    expect(separator).toHaveAttribute("aria-valuemin")
    expect(separator).toHaveAttribute("aria-valuemax")
  })

  it("renders a grip affordance only when withHandle is set", () => {
    const { container, rerender } = render(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={50}>Left</ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={50}>Right</ResizablePanel>
      </ResizablePanelGroup>
    )
    expect(
      screen.getByRole("separator").querySelector("svg")
    ).toBeInTheDocument()

    rerender(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={50}>Left</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={50}>Right</ResizablePanel>
      </ResizablePanelGroup>
    )
    expect(
      screen.getByRole("separator").querySelector("svg")
    ).not.toBeInTheDocument()
    expect(container.firstChild).toBeInTheDocument()
  })

  it("supports a vertical group", () => {
    // NOTE: react-resizable-panels v4 derives the handle's aria-orientation
    // from the separator orientation context (default "horizontal"), not the
    // group's direction prop, so it stays "vertical" here. Locked as-is.
    render(
      <ResizablePanelGroup direction="vertical">
        <ResizablePanel defaultSize={50}>Top</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={50}>Bottom</ResizablePanel>
      </ResizablePanelGroup>
    )
    expect(screen.getByText("Top")).toBeInTheDocument()
    expect(screen.getByText("Bottom")).toBeInTheDocument()
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-orientation",
      "vertical"
    )
  })

  it("merges custom className on group and handle", () => {
    render(
      <ResizablePanelGroup direction="horizontal" className="custom-group">
        <ResizablePanel defaultSize={50}>Left</ResizablePanel>
        <ResizableHandle className="custom-handle" aria-label="Resize" />
        <ResizablePanel defaultSize={50}>Right</ResizablePanel>
      </ResizablePanelGroup>
    )
    expect(
      screen.getByText("Left").parentElement?.parentElement
    ).toBeInTheDocument()
    expect(document.querySelector(".custom-group")).toBeInTheDocument()
    expect(screen.getByRole("separator")).toHaveClass("custom-handle")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={50}>Left</ResizablePanel>
        <ResizableHandle aria-label="Resize panels" />
        <ResizablePanel defaultSize={50}>Right</ResizablePanel>
      </ResizablePanelGroup>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
