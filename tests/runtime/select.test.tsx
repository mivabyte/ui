import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it, vi } from "vitest"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../../src/components/ui/select.js"

// jsdom lacks Pointer Capture; Radix Select calls it on trigger pointerdown.
if (typeof window.HTMLElement.prototype.hasPointerCapture !== "function") {
  window.HTMLElement.prototype.hasPointerCapture = () => false
}
if (typeof window.HTMLElement.prototype.setPointerCapture !== "function") {
  window.HTMLElement.prototype.setPointerCapture = () => {}
}
if (typeof window.HTMLElement.prototype.releasePointerCapture !== "function") {
  window.HTMLElement.prototype.releasePointerCapture = () => {}
}

function FruitSelect(props: React.ComponentProps<typeof Select>) {
  return (
    <Select {...props}>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Fruits</SelectLabel>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectSeparator />
          <SelectItem value="cherry" disabled>
            Cherry
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

describe("Select", () => {
  it("renders a closed combobox with placeholder", () => {
    render(<FruitSelect />)
    const trigger = screen.getByRole("combobox", { name: "Fruit" })
    expect(trigger).toHaveTextContent("Pick a fruit")
    expect(trigger).toHaveAttribute("data-state", "closed")
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
  })

  it("opens the listbox and selects an option", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<FruitSelect onValueChange={onValueChange} />)
    await user.click(screen.getByRole("combobox", { name: "Fruit" }))
    const listbox = await screen.findByRole("listbox")
    expect(listbox).toBeInTheDocument()
    expect(screen.getByText("Fruits")).toBeInTheDocument()
    await user.click(screen.getByRole("option", { name: "Apple" }))
    expect(onValueChange).toHaveBeenCalledWith("apple")
    expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveTextContent(
      "Apple"
    )
  })

  it("supports keyboard dismissal with Escape", async () => {
    const user = userEvent.setup()
    render(<FruitSelect />)
    await user.click(screen.getByRole("combobox", { name: "Fruit" }))
    await screen.findByRole("listbox")
    await user.keyboard("{Escape}")
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
  })

  it("does not select a disabled option", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<FruitSelect onValueChange={onValueChange} />)
    await user.click(screen.getByRole("combobox", { name: "Fruit" }))
    const cherry = await screen.findByRole("option", { name: "Cherry" })
    expect(cherry).toHaveAttribute("data-disabled")
    await user.click(cherry)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("supports controlled value", () => {
    render(<FruitSelect value="banana" />)
    expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveTextContent(
      "Banana"
    )
  })

  it("renders a disabled trigger that cannot open", async () => {
    const user = userEvent.setup()
    render(
      <Select disabled>
        <SelectTrigger aria-label="Fruit">
          <SelectValue placeholder="Pick a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
    )
    const trigger = screen.getByRole("combobox", { name: "Fruit" })
    expect(trigger).toBeDisabled()
    await user.click(trigger)
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
  })

  it("merges custom className on trigger and content", async () => {
    const user = userEvent.setup()
    render(
      <Select>
        <SelectTrigger aria-label="Fruit" className="custom-trigger">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent className="custom-content">
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
    )
    expect(screen.getByRole("combobox")).toHaveClass("custom-trigger")
    await user.click(screen.getByRole("combobox"))
    expect(await screen.findByRole("listbox")).toHaveClass("custom-content")
  })

  it("has no axe violations while closed", async () => {
    const { container } = render(<FruitSelect />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })

  it("has no axe violations while open", async () => {
    const user = userEvent.setup()
    render(<FruitSelect />)
    await user.click(screen.getByRole("combobox", { name: "Fruit" }))
    const listbox = await screen.findByRole("listbox")
    const r = await axe(listbox)
    expect(r.violations).toEqual([])
  })
})
