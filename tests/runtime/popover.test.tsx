import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "../../src/components/ui/popover.js"

describe("Popover", () => {
  it("keeps content hidden until the trigger is activated", async () => {
    const user = userEvent.setup()
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Details</PopoverContent>
      </Popover>
    )
    expect(screen.queryByText("Details")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Open" }))
    expect(await screen.findByText("Details")).toBeInTheDocument()
  })

  it("exposes open content as a dialog with data-state=open", async () => {
    const user = userEvent.setup()
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Details</PopoverContent>
      </Popover>
    )
    await user.click(screen.getByRole("button", { name: "Open" }))
    const content = await screen.findByText("Details")
    expect(content).toHaveAttribute("data-state", "open")
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("closes on Escape", async () => {
    const user = userEvent.setup()
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Details</PopoverContent>
      </Popover>
    )
    await user.click(screen.getByRole("button", { name: "Open" }))
    await screen.findByText("Details")
    await user.keyboard("{Escape}")
    await waitFor(() =>
      expect(screen.queryByText("Details")).not.toBeInTheDocument()
    )
  })

  it("supports controlled open state", () => {
    render(
      <Popover open>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Controlled body</PopoverContent>
      </Popover>
    )
    expect(screen.getByText("Controlled body")).toBeInTheDocument()
  })

  it("supports an anchor element", () => {
    render(
      <Popover open>
        <PopoverAnchor asChild>
          <span>Anchor point</span>
        </PopoverAnchor>
        <PopoverContent>Anchored body</PopoverContent>
      </Popover>
    )
    expect(screen.getByText("Anchor point")).toBeInTheDocument()
    expect(screen.getByText("Anchored body")).toBeInTheDocument()
  })

  it("merges custom className into the content", async () => {
    const user = userEvent.setup()
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent className="custom-pop">Details</PopoverContent>
      </Popover>
    )
    await user.click(screen.getByRole("button", { name: "Open" }))
    expect(await screen.findByText("Details")).toHaveClass("custom-pop")
  })

  it("has no axe violations on the trigger", async () => {
    const { container } = render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Details</PopoverContent>
      </Popover>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })

  it("has no axe violations while open", async () => {
    const user = userEvent.setup()
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent aria-label="More details">
          <button type="button">Take action</button>
        </PopoverContent>
      </Popover>
    )
    await user.click(screen.getByRole("button", { name: "Open" }))
    const dialog = await screen.findByRole("dialog")
    const r = await axe(dialog)
    expect(r.violations).toEqual([])
  })
})
