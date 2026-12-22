import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
} from "../../src/components/ui/dialog"

function BasicDialog({
  onOpenChange,
  ...rootProps
}: React.ComponentProps<typeof Dialog>) {
  return (
    <Dialog onOpenChange={onOpenChange} {...rootProps}>
      <DialogTrigger>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dialog title</DialogTitle>
          <DialogDescription>Dialog description</DialogDescription>
        </DialogHeader>
        <p>Dialog body</p>
        <DialogFooter>
          <button type="button">Confirm</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

describe("Dialog", () => {
  it("renders a trigger and keeps the content hidden until opened", () => {
    render(<BasicDialog />)
    expect(
      screen.getByRole("button", { name: "Open dialog" })
    ).toBeInTheDocument()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(screen.queryByText("Dialog title")).not.toBeInTheDocument()
  })

  it("opens on trigger click and exposes title, description, and body", async () => {
    const user = userEvent.setup()
    render(<BasicDialog />)
    await user.click(screen.getByRole("button", { name: "Open dialog" }))
    const dialog = await screen.findByRole("dialog")
    expect(dialog).toBeInTheDocument()
    expect(
      screen.getByRole("heading", { name: "Dialog title" })
    ).toBeInTheDocument()
    expect(screen.getByText("Dialog description")).toBeInTheDocument()
    expect(screen.getByText("Dialog body")).toBeInTheDocument()
    expect(screen.getByText("Confirm")).toBeInTheDocument()
  })

  it("closes via the built-in close button and reports onOpenChange", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<BasicDialog onOpenChange={onOpenChange} />)
    await user.click(screen.getByRole("button", { name: "Open dialog" }))
    await screen.findByRole("dialog")
    await user.click(screen.getByRole("button", { name: "Close" }))
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("closes on Escape", async () => {
    const user = userEvent.setup()
    render(<BasicDialog />)
    await user.click(screen.getByRole("button", { name: "Open dialog" }))
    await screen.findByRole("dialog")
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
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
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogTitle>Controlled title</DialogTitle>
              <DialogDescription>Controlled description</DialogDescription>
            </DialogContent>
          </Dialog>
        </>
      )
    }
    render(<Controlled />)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "External open" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
  })

  it("renders open by default with defaultOpen", () => {
    render(<BasicDialog defaultOpen />)
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Dialog title")).toBeInTheDocument()
  })

  it("DialogClose with asChild closes the dialog from a custom button", async () => {
    const user = userEvent.setup()
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
          <DialogClose asChild>
            <button type="button">Custom dismiss</button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    )
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Custom dismiss" }))
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
  })

  it("DialogTrigger with asChild renders the custom trigger element", async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger asChild>
          <a href="#dialog-link">Open as link</a>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>
    )
    const trigger = screen.getByRole("link", { name: "Open as link" })
    expect(trigger).toBeInTheDocument()
    await user.click(trigger)
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
  })

  it("merges custom className on content, overlay, header, and title", () => {
    render(
      <Dialog defaultOpen>
        <DialogOverlay data-testid="dlg-overlay" className="custom-overlay" />
        <DialogContent className="custom-content">
          <DialogHeader className="custom-header">
            <DialogTitle className="custom-title">Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    )
    const content = screen.getByRole("dialog")
    expect(content.className).toContain("custom-content")
    expect(content.className).toContain("bg-background")
    const overlay = screen.getByTestId("dlg-overlay")
    expect(overlay.className).toContain("custom-overlay")
    expect(overlay.className).toContain("bg-black/80")
    expect(screen.getByRole("heading").className).toContain("custom-title")
  })

  it("forwards refs to content, overlay, and title", () => {
    const contentRef = React.createRef<HTMLDivElement>()
    const overlayRef = React.createRef<HTMLDivElement>()
    const titleRef = React.createRef<HTMLHeadingElement>()
    render(
      <Dialog defaultOpen>
        <DialogOverlay ref={overlayRef} />
        <DialogContent ref={contentRef}>
          <DialogTitle ref={titleRef}>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>
    )
    expect(contentRef.current).toBeInstanceOf(HTMLDivElement)
    expect(contentRef.current).toHaveAttribute("role", "dialog")
    expect(overlayRef.current).toBeInstanceOf(HTMLDivElement)
    expect(titleRef.current?.textContent).toBe("Title")
  })

  it("has no axe violations when open", async () => {
    render(<BasicDialog defaultOpen />)
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    const result = await axe(document.body)
    expect(result.violations).toEqual([])
  })
})
