import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it, vi } from "vitest"

import {
  RadioGroup,
  RadioGroupItem,
} from "../../src/components/ui/radio-group.js"

function LabeledGroup(props: React.ComponentProps<typeof RadioGroup>) {
  return (
    <RadioGroup aria-label="Pick a colour" {...props}>
      <div>
        <RadioGroupItem value="red" id="rg-red" />
        <label htmlFor="rg-red">Red</label>
      </div>
      <div>
        <RadioGroupItem value="blue" id="rg-blue" />
        <label htmlFor="rg-blue">Blue</label>
      </div>
      <div>
        <RadioGroupItem value="green" id="rg-green" disabled />
        <label htmlFor="rg-green">Green</label>
      </div>
    </RadioGroup>
  )
}

describe("RadioGroup", () => {
  it("renders a radiogroup with labelled radio options", () => {
    render(<LabeledGroup />)
    expect(
      screen.getByRole("radiogroup", { name: "Pick a colour" })
    ).toBeInTheDocument()
    expect(screen.getAllByRole("radio")).toHaveLength(3)
    expect(screen.getByRole("radio", { name: "Red" })).toBeInTheDocument()
  })

  it("checks the default value and updates on click", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<LabeledGroup defaultValue="red" onValueChange={onValueChange} />)
    expect(screen.getByRole("radio", { name: "Red" })).toHaveAttribute(
      "data-state",
      "checked"
    )
    await user.click(screen.getByRole("radio", { name: "Blue" }))
    expect(screen.getByRole("radio", { name: "Blue" })).toHaveAttribute(
      "data-state",
      "checked"
    )
    expect(screen.getByRole("radio", { name: "Red" })).toHaveAttribute(
      "data-state",
      "unchecked"
    )
    expect(onValueChange).toHaveBeenCalledWith("blue")
  })

  it("moves selection with arrow keys", async () => {
    const user = userEvent.setup()
    render(<LabeledGroup defaultValue="red" />)
    await user.click(screen.getByRole("radio", { name: "Red" }))
    // Hold the arrow key: Radix moves focus in a macrotask and only
    // auto-checks while an arrow key is still pressed (jsdom dispatches
    // keydown/keyup back-to-back, so release after the state settles).
    await user.keyboard("{ArrowDown>}")
    // Roving focus moves in a macrotask; poll for the settled state.
    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "Blue" })).toHaveAttribute(
        "data-state",
        "checked"
      )
    )
    await user.keyboard("{/ArrowDown}")
  })

  it("does not select a disabled item", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<LabeledGroup defaultValue="red" onValueChange={onValueChange} />)
    const green = screen.getByRole("radio", { name: "Green" })
    expect(green).toBeDisabled()
    await user.click(green)
    expect(green).toHaveAttribute("data-state", "unchecked")
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("supports controlled value", () => {
    const onValueChange = vi.fn()
    const { rerender } = render(
      <LabeledGroup value="red" onValueChange={onValueChange} />
    )
    rerender(<LabeledGroup value="blue" onValueChange={onValueChange} />)
    expect(screen.getByRole("radio", { name: "Blue" })).toHaveAttribute(
      "data-state",
      "checked"
    )
  })

  it("merges custom className on root and items", () => {
    render(
      <RadioGroup aria-label="Pick" className="custom-group" defaultValue="red">
        <RadioGroupItem value="red" aria-label="Red" className="custom-item" />
      </RadioGroup>
    )
    expect(screen.getByRole("radiogroup")).toHaveClass("custom-group")
    expect(screen.getByRole("radio", { name: "Red" })).toHaveClass(
      "custom-item"
    )
  })

  it("has no axe violations", async () => {
    const { container } = render(<LabeledGroup defaultValue="blue" />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
