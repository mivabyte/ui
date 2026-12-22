import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "../../src/components/ui/hover-card"

describe("HoverCard", () => {
  it("renders a trigger and keeps the content hidden until opened", () => {
    render(
      <HoverCard>
        <HoverCardTrigger>Hover me</HoverCardTrigger>
        <HoverCardContent>Card body</HoverCardContent>
      </HoverCard>
    )
    expect(screen.getByText("Hover me")).toBeInTheDocument()
    expect(screen.queryByText("Card body")).not.toBeInTheDocument()
  })

  it("opens on hover when delays are zero", async () => {
    const user = userEvent.setup()
    render(
      <HoverCard openDelay={0} closeDelay={0}>
        <HoverCardTrigger>Hover me</HoverCardTrigger>
        <HoverCardContent>Card body</HoverCardContent>
      </HoverCard>
    )
    await user.hover(screen.getByText("Hover me"))
    expect(await screen.findByText("Card body")).toBeInTheDocument()
  })

  it("opens in controlled mode and reports onOpenChange", async () => {
    const onOpenChange = vi.fn()
    render(
      <HoverCard open onOpenChange={onOpenChange}>
        <HoverCardTrigger>Hover me</HoverCardTrigger>
        <HoverCardContent>Controlled body</HoverCardContent>
      </HoverCard>
    )
    expect(await screen.findByText("Controlled body")).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("closes on Escape from controlled open state", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [open, setOpen] = React.useState(true)
      return (
        <HoverCard open={open} onOpenChange={setOpen}>
          <HoverCardTrigger>Hover me</HoverCardTrigger>
          <HoverCardContent>Escapable body</HoverCardContent>
        </HoverCard>
      )
    }
    render(<Controlled />)
    expect(await screen.findByText("Escapable body")).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByText("Escapable body")).not.toBeInTheDocument()
    })
  })

  it("HoverCardTrigger with asChild renders a custom element", async () => {
    const user = userEvent.setup()
    render(
      <HoverCard openDelay={0} closeDelay={0}>
        <HoverCardTrigger asChild>
          <a href="#hover-link">Hover link</a>
        </HoverCardTrigger>
        <HoverCardContent>Linked body</HoverCardContent>
      </HoverCard>
    )
    const trigger = screen.getByRole("link", { name: "Hover link" })
    await user.hover(trigger)
    expect(await screen.findByText("Linked body")).toBeInTheDocument()
  })

  it("merges custom className on the content", async () => {
    render(
      <HoverCard open>
        <HoverCardTrigger>Hover me</HoverCardTrigger>
        <HoverCardContent className="custom-card" data-testid="hover-content">
          Card body
        </HoverCardContent>
      </HoverCard>
    )
    const content = await screen.findByTestId("hover-content")
    expect(content.className).toContain("custom-card")
    expect(content.className).toContain("bg-popover")
  })

  it("forwards refs to trigger and content", async () => {
    const triggerRef = React.createRef<HTMLAnchorElement>()
    const contentRef = React.createRef<HTMLDivElement>()
    render(
      <HoverCard open>
        <HoverCardTrigger ref={triggerRef}>Hover me</HoverCardTrigger>
        <HoverCardContent ref={contentRef}>Card body</HoverCardContent>
      </HoverCard>
    )
    expect(triggerRef.current).toBeInstanceOf(HTMLAnchorElement)
    expect(await screen.findByText("Card body")).toBeInTheDocument()
    expect(contentRef.current).toBeInstanceOf(HTMLDivElement)
  })

  it("has no axe violations when open", async () => {
    render(
      <main>
        <HoverCard open>
          <HoverCardTrigger>Hover me</HoverCardTrigger>
          <HoverCardContent>Accessible body</HoverCardContent>
        </HoverCard>
      </main>
    )
    expect(await screen.findByText("Accessible body")).toBeInTheDocument()
    const result = await axe(document.body)
    expect(result.violations).toEqual([])
  })
})
