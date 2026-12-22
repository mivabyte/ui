import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../src/components/ui/collapsible"

describe("Collapsible", () => {
  it("renders trigger as button and hides content by default", () => {
    render(
      <Collapsible>
        <CollapsibleTrigger>Toggle</CollapsibleTrigger>
        <CollapsibleContent>Secret</CollapsibleContent>
      </Collapsible>
    )
    expect(screen.getByRole("button", { name: "Toggle" })).toBeInTheDocument()
    expect(screen.queryByText("Secret")).toBeNull()
  })

  it("expands content on trigger click", async () => {
    const user = userEvent.setup()
    render(
      <Collapsible>
        <CollapsibleTrigger>Open</CollapsibleTrigger>
        <CollapsibleContent>Details</CollapsibleContent>
      </Collapsible>
    )
    await user.click(screen.getByRole("button", { name: "Open" }))
    expect(screen.getByText("Details")).toBeInTheDocument()
  })

  it("collapses on second click", async () => {
    const user = userEvent.setup()
    render(
      <Collapsible>
        <CollapsibleTrigger>T</CollapsibleTrigger>
        <CollapsibleContent>C</CollapsibleContent>
      </Collapsible>
    )
    const btn = screen.getByRole("button", { name: "T" })
    await user.click(btn)
    expect(screen.getByText("C")).toBeInTheDocument()
    await user.click(btn)
    expect(screen.queryByText("C")).toBeNull()
  })

  it("supports uncontrolled defaultOpen", () => {
    render(
      <Collapsible defaultOpen>
        <CollapsibleTrigger>T</CollapsibleTrigger>
        <CollapsibleContent>Open content</CollapsibleContent>
      </Collapsible>
    )
    expect(screen.getByText("Open content")).toBeInTheDocument()
  })

  it("supports controlled open prop", () => {
    render(
      <Collapsible open>
        <CollapsibleTrigger>T</CollapsibleTrigger>
        <CollapsibleContent>Controlled open</CollapsibleContent>
      </Collapsible>
    )
    expect(screen.getByText("Controlled open")).toBeInTheDocument()
  })

  it("reports changes via onOpenChange", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Collapsible onOpenChange={onOpenChange}>
        <CollapsibleTrigger>Trig</CollapsibleTrigger>
        <CollapsibleContent>Body</CollapsibleContent>
      </Collapsible>
    )
    await user.click(screen.getByRole("button", { name: "Trig" }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it("controlled component updates with state", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [open, setOpen] = React.useState(false)
      return (
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger>CT</CollapsibleTrigger>
          <CollapsibleContent>CB</CollapsibleContent>
        </Collapsible>
      )
    }
    render(<Controlled />)
    expect(screen.queryByText("CB")).toBeNull()
    await user.click(screen.getByRole("button", { name: "CT" }))
    expect(screen.getByText("CB")).toBeInTheDocument()
  })

  it("sets aria-expanded on trigger", async () => {
    const user = userEvent.setup()
    render(
      <Collapsible>
        <CollapsibleTrigger>Exp</CollapsibleTrigger>
        <CollapsibleContent>Body</CollapsibleContent>
      </Collapsible>
    )
    const btn = screen.getByRole("button", { name: "Exp" })
    expect(btn).toHaveAttribute("aria-expanded", "false")
    await user.click(btn)
    expect(btn).toHaveAttribute("aria-expanded", "true")
  })

  it("does not open when disabled", async () => {
    const user = userEvent.setup()
    render(
      <Collapsible disabled>
        <CollapsibleTrigger>Dis</CollapsibleTrigger>
        <CollapsibleContent>Hidden</CollapsibleContent>
      </Collapsible>
    )
    await user.click(screen.getByRole("button", { name: "Dis" }))
    expect(screen.queryByText("Hidden")).toBeNull()
  })

  it("forwards data attributes to root", () => {
    render(
      <Collapsible data-testid="root">
        <CollapsibleTrigger>T</CollapsibleTrigger>
        <CollapsibleContent>C</CollapsibleContent>
      </Collapsible>
    )
    expect(screen.getByTestId("root")).toBeInTheDocument()
  })
})
