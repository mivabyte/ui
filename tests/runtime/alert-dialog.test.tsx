import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../src/components/ui/alert-dialog"

function BasicDialog({
  onAction,
  onCancel,
  open,
  onOpenChange,
}: {
  onAction?: () => void
  onCancel?: () => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogTrigger>Delete item</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onAction}>Confirm</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

describe("AlertDialog", () => {
  it("is closed by default and opens on trigger click", async () => {
    const user = userEvent.setup()
    render(<BasicDialog />)
    expect(screen.queryByRole("alertdialog")).toBeNull()
    await user.click(screen.getByRole("button", { name: "Delete item" }))
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    expect(screen.getByText("Are you sure?")).toBeInTheDocument()
    expect(
      screen.getByText("This action cannot be undone.")
    ).toBeInTheDocument()
  })

  it("fires the action callback when confirming", async () => {
    const onAction = vi.fn()
    const user = userEvent.setup()
    render(<BasicDialog onAction={onAction} />)
    await user.click(screen.getByRole("button", { name: "Delete item" }))
    await user.click(screen.getByRole("button", { name: "Confirm" }))
    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it("closes when cancel is clicked", async () => {
    const onCancel = vi.fn()
    const user = userEvent.setup()
    render(<BasicDialog onCancel={onCancel} />)
    await user.click(screen.getByRole("button", { name: "Delete item" }))
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Cancel" }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).toBeNull()
    })
  })

  it("supports controlled open state via onOpenChange", async () => {
    const onOpenChange = vi.fn()
    const user = userEvent.setup()
    render(<BasicDialog open={false} onOpenChange={onOpenChange} />)
    expect(screen.queryByRole("alertdialog")).toBeNull()
    await user.click(screen.getByRole("button", { name: "Delete item" }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it("renders open on mount when defaultOpen is set", () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Open now</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    )
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    expect(screen.getByText("Open now")).toBeInTheDocument()
  })

  it("styles the action as default button and cancel as outline button", async () => {
    const user = userEvent.setup()
    render(<BasicDialog />)
    await user.click(screen.getByRole("button", { name: "Delete item" }))
    expect(screen.getByRole("button", { name: "Confirm" })).toHaveClass(
      "bg-primary"
    )
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveClass("border")
  })

  it("merges custom className on content", () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent className="custom-dialog">
          <AlertDialogTitle>T</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    )
    expect(screen.getByRole("alertdialog")).toHaveClass("custom-dialog")
  })

  it("supports keyboard Escape reporting via onEscapeKeyDown passthrough", async () => {
    const onEscape = vi.fn()
    const user = userEvent.setup()
    render(
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent onEscapeKeyDown={onEscape}>
          <AlertDialogTitle>T</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    )
    await user.click(screen.getByRole("button", { name: "Open" }))
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    await user.keyboard("{Escape}")
    expect(onEscape).toHaveBeenCalledTimes(1)
  })

  it("has no axe violations when open", async () => {
    const user = userEvent.setup()
    render(<BasicDialog />)
    await user.click(screen.getByRole("button", { name: "Delete item" }))
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    const results = await axe(document.body)
    expect(results.violations).toEqual([])
  })
})
