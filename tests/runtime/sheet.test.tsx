import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetTitle,
  SheetTrigger,
} from "../../src/components/ui/sheet.js"

function BasicSheet() {
  return (
    <Sheet>
      <SheetTrigger>Open sheet</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Sheet title</SheetTitle>
          <SheetDescription>Sheet description</SheetDescription>
        </SheetHeader>
        <p>Sheet body</p>
        <SheetFooter>
          <SheetClose asChild>
            <button type="button">Done</button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

describe("Sheet", () => {
  it("stays closed until the trigger is activated", async () => {
    const user = userEvent.setup()
    render(<BasicSheet />)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Open sheet" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Sheet title")).toBeInTheDocument()
    expect(screen.getByText("Sheet description")).toBeInTheDocument()
    expect(screen.getByText("Sheet body")).toBeInTheDocument()
  })

  it("closes via the built-in close button", async () => {
    const user = userEvent.setup()
    render(<BasicSheet />)
    await user.click(screen.getByRole("button", { name: "Open sheet" }))
    await screen.findByRole("dialog")
    await user.click(screen.getByRole("button", { name: "Close" }))
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    )
  })

  it("closes via the footer close action and Escape", async () => {
    const user = userEvent.setup()
    render(<BasicSheet />)
    await user.click(screen.getByRole("button", { name: "Open sheet" }))
    await screen.findByRole("dialog")
    await user.click(screen.getByRole("button", { name: "Done" }))
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    )

    await user.click(screen.getByRole("button", { name: "Open sheet" }))
    await screen.findByRole("dialog")
    await user.keyboard("{Escape}")
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    )
  })

  it("defaults to the right side and supports other sides", () => {
    const { rerender } = render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Right</SheetTitle>
        </SheetContent>
      </Sheet>
    )
    expect(screen.getByRole("dialog")).toHaveClass(
      "data-[state=open]:slide-in-from-right"
    )

    rerender(
      <Sheet open>
        <SheetContent side="left">
          <SheetTitle>Left</SheetTitle>
        </SheetContent>
      </Sheet>
    )
    expect(screen.getByRole("dialog")).toHaveClass(
      "data-[state=open]:slide-in-from-left"
    )
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", "left")
  })

  it("renders an overlay with the dimming styles", () => {
    render(
      <Sheet open>
        <SheetOverlay data-testid="sheet-overlay" />
        <SheetContent>
          <SheetTitle>Title</SheetTitle>
        </SheetContent>
      </Sheet>
    )
    expect(screen.getByTestId("sheet-overlay")).toHaveClass("bg-black/80")
  })

  it("merges custom className on content", () => {
    render(
      <Sheet open>
        <SheetContent className="custom-sheet">
          <SheetTitle>Title</SheetTitle>
        </SheetContent>
      </Sheet>
    )
    expect(screen.getByRole("dialog")).toHaveClass("custom-sheet")
  })

  it("has no axe violations on the trigger", async () => {
    const { container } = render(<BasicSheet />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })

  it("has no axe violations while open", async () => {
    const user = userEvent.setup()
    render(<BasicSheet />)
    await user.click(screen.getByRole("button", { name: "Open sheet" }))
    const dialog = await screen.findByRole("dialog")
    const r = await axe(dialog)
    expect(r.violations).toEqual([])
  })
})
