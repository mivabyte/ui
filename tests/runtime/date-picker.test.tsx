import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { DatePicker } from "../../src/components/ui/date-picker"

describe("DatePicker", () => {
  it("renders a calendar", () => {
    const { container } = render(<DatePicker />)
    expect(container.querySelector('[data-slot="calendar"]')).not.toBeNull()
  })

  it("renders day gridcells", () => {
    render(<DatePicker />)
    expect(screen.getAllByRole("gridcell").length).toBeGreaterThan(20)
  })

  it("renders nav buttons", () => {
    render(<DatePicker />)
    expect(screen.getAllByRole("button").length).toBeGreaterThanOrEqual(2)
  })

  it("merges className onto calendar", () => {
    const { container } = render(<DatePicker className="dp-extra" />)
    expect(container.querySelector(".dp-extra")).not.toBeNull()
  })

  it("renders without className", () => {
    const { container } = render(<DatePicker />)
    expect(container.querySelector('[data-slot="calendar"]')).not.toBeNull()
  })

  it("renders grid role", () => {
    render(<DatePicker />)
    expect(screen.getAllByRole("grid").length).toBeGreaterThan(0)
  })

  it("renders undefined className without crashing", () => {
    const { container } = render(<DatePicker className={undefined} />)
    expect(container.querySelector('[data-slot="calendar"]')).not.toBeNull()
  })

  it("renders empty string className", () => {
    const { container } = render(<DatePicker className="" />)
    expect(container.querySelector('[data-slot="calendar"]')).not.toBeNull()
  })

  it("shows month label text", () => {
    const { container } = render(<DatePicker />)
    expect(container.textContent?.length).toBeGreaterThan(0)
  })
})
