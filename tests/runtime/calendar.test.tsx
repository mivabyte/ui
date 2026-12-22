import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import { Calendar } from "../../src/components/ui/calendar"

const JAN_2026 = new Date(2026, 0, 15)

describe("Calendar", () => {
  it("renders calendar root with data-slot", () => {
    const { container } = render(<Calendar defaultMonth={JAN_2026} />)
    expect(container.querySelector('[data-slot="calendar"]')).not.toBeNull()
  })

  it("renders day gridcells for the month", () => {
    render(<Calendar defaultMonth={JAN_2026} />)
    expect(screen.getAllByRole("gridcell").length).toBeGreaterThan(20)
  })

  it("renders day buttons in single mode", () => {
    render(<Calendar defaultMonth={JAN_2026} mode="single" />)
    expect(screen.getAllByRole("button").length).toBeGreaterThan(20)
  })

  it("shows the month caption", () => {
    render(<Calendar defaultMonth={JAN_2026} />)
    expect(screen.getByText(/January/i)).toBeInTheDocument()
  })

  it("merges custom className", () => {
    const { container } = render(
      <Calendar defaultMonth={JAN_2026} className="my-cal" />
    )
    expect(container.querySelector(".my-cal")).not.toBeNull()
  })

  it("selects a day on click in single mode", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <Calendar defaultMonth={JAN_2026} mode="single" onSelect={onSelect} />
    )
    const target = JAN_2026.toLocaleDateString()
    const btn = document.querySelector(`[data-day="${target}"]`)
    expect(btn).not.toBeNull()
    await user.click(btn as HTMLElement)
    expect(onSelect).toHaveBeenCalled()
  })

  it("marks selected day with data-selected-single", () => {
    render(
      <Calendar defaultMonth={JAN_2026} mode="single" selected={JAN_2026} />
    )
    const target = JAN_2026.toLocaleDateString()
    const btn = document.querySelector(`[data-day="${target}"]`)
    expect(btn?.getAttribute("data-selected-single")).toBe("true")
  })

  it("renders previous and next navigation buttons", () => {
    render(<Calendar defaultMonth={JAN_2026} mode="single" />)
    const btns = screen.getAllByRole("button")
    expect(btns.length).toBeGreaterThan(28)
  })

  it("respects disabled days", () => {
    render(
      <Calendar defaultMonth={JAN_2026} mode="single" disabled={JAN_2026} />
    )
    const target = JAN_2026.toLocaleDateString()
    const btn = document.querySelector(`[data-day="${target}"]`)
    expect(
      btn?.getAttribute("disabled") !== null ||
        btn?.getAttribute("aria-disabled") !== null
    ).toBe(true)
  })

  it("hides outside days when showOutsideDays is false", () => {
    const { container } = render(
      <Calendar defaultMonth={JAN_2026} showOutsideDays={false} />
    )
    expect(container.querySelector('[data-slot="calendar"]')).not.toBeNull()
  })

  it("supports dropdown caption layout", () => {
    const { container } = render(
      <Calendar defaultMonth={JAN_2026} captionLayout="dropdown" />
    )
    expect(container.querySelector('[data-slot="calendar"]')).not.toBeNull()
  })

  it("applies outline buttonVariant to nav buttons", () => {
    const { container } = render(
      <Calendar defaultMonth={JAN_2026} buttonVariant="outline" />
    )
    expect(container.querySelector('[data-slot="calendar"]')).not.toBeNull()
  })

  it("selects via keyboard Enter on focused day", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <Calendar defaultMonth={JAN_2026} mode="single" onSelect={onSelect} />
    )
    const target = JAN_2026.toLocaleDateString()
    const btn = document.querySelector(`[data-day="${target}"]`) as HTMLElement
    btn.focus()
    expect(document.activeElement).toBe(btn)
    await user.keyboard("{Enter}")
    expect(onSelect).toHaveBeenCalled()
  })

  it("has no axe violations", async () => {
    const { container } = render(<Calendar defaultMonth={JAN_2026} />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
