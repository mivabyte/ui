import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it, vi } from "vitest"

import { Toggle, toggleVariants } from "../../src/components/ui/toggle.js"

describe("toggleVariants", () => {
  it("uses the default variant and size", () => {
    const classes = toggleVariants({})
    expect(classes).toContain("bg-transparent")
    expect(classes).toContain("h-9")
  })

  it("supports the outline variant", () => {
    expect(toggleVariants({ variant: "outline" })).toContain("border")
  })

  it("supports sm and lg sizes", () => {
    expect(toggleVariants({ size: "sm" })).toContain("h-8")
    expect(toggleVariants({ size: "lg" })).toContain("h-10")
  })
})

describe("Toggle", () => {
  it("renders an unpressed toggle button", () => {
    render(<Toggle aria-label="Bold">B</Toggle>)
    const button = screen.getByRole("button", { name: "Bold" })
    expect(button).toHaveAttribute("aria-pressed", "false")
    expect(button).toHaveAttribute("data-state", "off")
  })

  it("toggles pressed state on click", async () => {
    const user = userEvent.setup()
    const onPressedChange = vi.fn()
    render(
      <Toggle aria-label="Bold" onPressedChange={onPressedChange}>
        B
      </Toggle>
    )
    const button = screen.getByRole("button", { name: "Bold" })
    await user.click(button)
    expect(button).toHaveAttribute("aria-pressed", "true")
    expect(button).toHaveAttribute("data-state", "on")
    expect(onPressedChange).toHaveBeenCalledWith(true)
  })

  it("toggles with the keyboard", async () => {
    const user = userEvent.setup()
    render(<Toggle aria-label="Italic">I</Toggle>)
    const button = screen.getByRole("button", { name: "Italic" })
    button.focus()
    await user.keyboard(" ")
    expect(button).toHaveAttribute("aria-pressed", "true")
  })

  it("supports controlled pressed state", () => {
    const { rerender } = render(
      <Toggle aria-label="Bold" pressed={false} onPressedChange={() => {}}>
        B
      </Toggle>
    )
    rerender(
      <Toggle aria-label="Bold" pressed onPressedChange={() => {}}>
        B
      </Toggle>
    )
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true")
  })

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup()
    const onPressedChange = vi.fn()
    render(
      <Toggle aria-label="Bold" disabled onPressedChange={onPressedChange}>
        B
      </Toggle>
    )
    const button = screen.getByRole("button", { name: "Bold" })
    expect(button).toBeDisabled()
    await user.click(button)
    expect(button).toHaveAttribute("aria-pressed", "false")
    expect(onPressedChange).not.toHaveBeenCalled()
  })

  it("applies variant, size, and custom className", () => {
    render(
      <Toggle aria-label="Bold" variant="outline" size="lg" className="custom">
        B
      </Toggle>
    )
    const button = screen.getByRole("button")
    expect(button.className).toContain("border")
    expect(button.className).toContain("h-10")
    expect(button).toHaveClass("custom")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <div>
        <Toggle aria-label="Bold" defaultPressed>
          B
        </Toggle>
        <Toggle aria-label="Italic">I</Toggle>
      </div>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
