import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it, vi } from "vitest"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "../../src/components/ui/toggle-group.js"

// NOTE: Radix renders type="single" groups as radiogroup/radio and
// type="multiple" groups as group/button. Assertions follow the real roles.

describe("ToggleGroup", () => {
  it("renders a single group with radio items", () => {
    render(
      <ToggleGroup type="single" aria-label="Text alignment">
        <ToggleGroupItem value="left" aria-label="Align left">
          L
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">
          C
        </ToggleGroupItem>
      </ToggleGroup>
    )
    expect(
      screen.getByRole("radiogroup", { name: "Text alignment" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("radio", { name: "Align left" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("radio", { name: "Align center" })
    ).toBeInTheDocument()
  })

  it("selects a single value on click", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <ToggleGroup
        type="single"
        defaultValue="left"
        aria-label="Align"
        onValueChange={onValueChange}
      >
        <ToggleGroupItem value="left" aria-label="Align left">
          L
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">
          C
        </ToggleGroupItem>
      </ToggleGroup>
    )
    expect(screen.getByRole("radio", { name: "Align left" })).toHaveAttribute(
      "data-state",
      "on"
    )
    await user.click(screen.getByRole("radio", { name: "Align center" }))
    expect(onValueChange).toHaveBeenCalledWith("center")
    expect(screen.getByRole("radio", { name: "Align center" })).toHaveAttribute(
      "data-state",
      "on"
    )
    expect(screen.getByRole("radio", { name: "Align center" })).toHaveAttribute(
      "aria-checked",
      "true"
    )
    expect(screen.getByRole("radio", { name: "Align left" })).toHaveAttribute(
      "data-state",
      "off"
    )
  })

  it("selects with the keyboard", async () => {
    const user = userEvent.setup()
    render(
      <ToggleGroup type="single" aria-label="Align">
        <ToggleGroupItem value="left" aria-label="Align left">
          L
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">
          C
        </ToggleGroupItem>
      </ToggleGroup>
    )
    screen.getByRole("radio", { name: "Align center" }).focus()
    await user.keyboard(" ")
    expect(screen.getByRole("radio", { name: "Align center" })).toHaveAttribute(
      "data-state",
      "on"
    )
  })

  it("supports multiple selection as group/button", async () => {
    const user = userEvent.setup()
    render(
      <ToggleGroup type="multiple" defaultValue={["left"]} aria-label="Style">
        <ToggleGroupItem value="left" aria-label="Align left">
          L
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">
          C
        </ToggleGroupItem>
      </ToggleGroup>
    )
    // Radix renders type="multiple" roots as role="toolbar" (single => radiogroup).
    expect(screen.getByRole("toolbar", { name: "Style" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Align center" }))
    expect(screen.getByRole("button", { name: "Align left" })).toHaveAttribute(
      "data-state",
      "on"
    )
    expect(
      screen.getByRole("button", { name: "Align center" })
    ).toHaveAttribute("data-state", "on")
  })

  it("does not activate a disabled item", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <ToggleGroup
        type="single"
        aria-label="Align"
        onValueChange={onValueChange}
      >
        <ToggleGroupItem value="left" aria-label="Align left">
          L
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right" disabled>
          R
        </ToggleGroupItem>
      </ToggleGroup>
    )
    const right = screen.getByRole("radio", { name: "Align right" })
    expect(right).toBeDisabled()
    await user.click(right)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(right).toHaveAttribute("data-state", "off")
  })

  it("propagates group variant and size to items", () => {
    render(
      <ToggleGroup type="single" variant="outline" size="sm" aria-label="Align">
        <ToggleGroupItem value="left" aria-label="Align left">
          L
        </ToggleGroupItem>
      </ToggleGroup>
    )
    const item = screen.getByRole("radio", { name: "Align left" })
    expect(item.className).toContain("border")
    expect(item.className).toContain("h-8")
  })

  it("merges custom className on group and items", () => {
    render(
      <ToggleGroup type="single" aria-label="Align" className="custom-group">
        <ToggleGroupItem
          value="left"
          aria-label="Align left"
          className="custom-item"
        >
          L
        </ToggleGroupItem>
      </ToggleGroup>
    )
    expect(screen.getByRole("radiogroup")).toHaveClass("custom-group")
    expect(screen.getByRole("radio")).toHaveClass("custom-item")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <ToggleGroup type="single" defaultValue="left" aria-label="Align">
        <ToggleGroupItem value="left" aria-label="Align left">
          L
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">
          C
        </ToggleGroupItem>
      </ToggleGroup>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
