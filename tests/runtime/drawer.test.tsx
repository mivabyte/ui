import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerTitle,
  DrawerTrigger,
} from "../../src/components/ui/drawer"

if (!window.HTMLElement.prototype.setPointerCapture) {
  window.HTMLElement.prototype.setPointerCapture = () => {}
}
if (!window.HTMLElement.prototype.releasePointerCapture) {
  window.HTMLElement.prototype.releasePointerCapture = () => {}
}
if (!window.HTMLElement.prototype.hasPointerCapture) {
  window.HTMLElement.prototype.hasPointerCapture = () => false
}

function BasicDrawer({
  onOpenChange,
  ...rootProps
}: React.ComponentProps<typeof Drawer>) {
  return (
    <Drawer onOpenChange={onOpenChange} {...rootProps}>
      <DrawerTrigger>Open drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Drawer title</DrawerTitle>
          <DrawerDescription>Drawer description</DrawerDescription>
        </DrawerHeader>
        <p>Drawer body</p>
        <DrawerFooter>
          <DrawerClose asChild>
            <button type="button">Dismiss drawer</button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

describe("Drawer", () => {
  it("renders a trigger and keeps the content hidden until opened", () => {
    render(<BasicDrawer />)
    expect(
      screen.getByRole("button", { name: "Open drawer" })
    ).toBeInTheDocument()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(screen.queryByText("Drawer title")).not.toBeInTheDocument()
  })

  it("opens on trigger click and shows title, description, and body", async () => {
    const user = userEvent.setup()
    render(<BasicDrawer />)
    await user.click(screen.getByRole("button", { name: "Open drawer" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    expect(
      screen.getByRole("heading", { name: "Drawer title" })
    ).toBeInTheDocument()
    expect(screen.getByText("Drawer description")).toBeInTheDocument()
    expect(screen.getByText("Drawer body")).toBeInTheDocument()
  })

  it("closes via DrawerClose and reports onOpenChange", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<BasicDrawer onOpenChange={onOpenChange} />)
    await user.click(screen.getByRole("button", { name: "Open drawer" }))
    await screen.findByRole("dialog")
    await user.click(screen.getByRole("button", { name: "Dismiss drawer" }))
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("supports controlled open state", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            External open
          </button>
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerContent>
              <DrawerTitle>Controlled drawer</DrawerTitle>
              <DrawerDescription>Controlled description</DrawerDescription>
            </DrawerContent>
          </Drawer>
        </>
      )
    }
    render(<Controlled />)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "External open" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Controlled drawer")).toBeInTheDocument()
  })

  it("renders content with shouldScaleBackground disabled", async () => {
    const user = userEvent.setup()
    render(<BasicDrawer shouldScaleBackground={false} />)
    await user.click(screen.getByRole("button", { name: "Open drawer" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Drawer title")).toBeInTheDocument()
  })

  it("DrawerTrigger with asChild renders a custom trigger element", async () => {
    const user = userEvent.setup()
    render(
      <Drawer>
        <DrawerTrigger asChild>
          <a href="#drawer-link">Open as link</a>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Title</DrawerTitle>
          <DrawerDescription>Description</DrawerDescription>
        </DrawerContent>
      </Drawer>
    )
    const trigger = screen.getByRole("link", { name: "Open as link" })
    await user.click(trigger)
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
  })

  it("merges custom className on content, overlay, and title", () => {
    render(
      <Drawer defaultOpen>
        <DrawerContent className="custom-drawer-content">
          <DrawerTitle className="custom-drawer-title">Title</DrawerTitle>
          <DrawerDescription className="custom-drawer-desc">
            Description
          </DrawerDescription>
        </DrawerContent>
      </Drawer>
    )
    const dialog = screen.getByRole("dialog")
    expect(dialog.className).toContain("custom-drawer-content")
    expect(dialog.className).toContain("rounded-t-[10px]")
    expect(screen.getByRole("heading").className).toContain(
      "custom-drawer-title"
    )
    expect(screen.getByText("Description").className).toContain(
      "custom-drawer-desc"
    )
  })

  it("merges custom className on a standalone overlay", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <Drawer defaultOpen>
        <DrawerOverlay
          ref={ref}
          data-testid="drawer-overlay"
          className="custom-drawer-overlay"
        />
        <DrawerContent>
          <DrawerTitle>Title</DrawerTitle>
          <DrawerDescription>Description</DrawerDescription>
        </DrawerContent>
      </Drawer>
    )
    const overlay = screen.getByTestId("drawer-overlay")
    expect(overlay.className).toContain("custom-drawer-overlay")
    expect(overlay.className).toContain("bg-black/80")
    expect(ref.current).toBe(overlay)
  })

  it("forwards refs to content and title", () => {
    const contentRef = React.createRef<HTMLDivElement>()
    const titleRef = React.createRef<HTMLHeadingElement>()
    render(
      <Drawer defaultOpen>
        <DrawerContent ref={contentRef}>
          <DrawerTitle ref={titleRef}>Title</DrawerTitle>
          <DrawerDescription>Description</DrawerDescription>
        </DrawerContent>
      </Drawer>
    )
    expect(contentRef.current).toBeInstanceOf(HTMLDivElement)
    expect(contentRef.current).toHaveAttribute("role", "dialog")
    expect(titleRef.current?.textContent).toBe("Title")
  })

  it("has no axe violations when open", async () => {
    render(
      <Drawer defaultOpen>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Drawer title</DrawerTitle>
            <DrawerDescription>Drawer description</DrawerDescription>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    )
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    const result = await axe(document.body)
    expect(result.violations).toEqual([])
  })
})
