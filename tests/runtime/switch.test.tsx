import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it, vi } from "vitest"

import { Switch } from "../../src/components/ui/switch.js"

describe("Switch", () => {
  it("renders an unchecked switch", () => {
    render(<Switch aria-label="Airplane mode" />)
    const control = screen.getByRole("switch", { name: "Airplane mode" })
    expect(control).toHaveAttribute("aria-checked", "false")
    expect(control).toHaveAttribute("data-state", "unchecked")
  })

  it("toggles on click and reports the change", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <Switch aria-label="Airplane mode" onCheckedChange={onCheckedChange} />
    )
    const control = screen.getByRole("switch", { name: "Airplane mode" })
    await user.click(control)
    expect(control).toHaveAttribute("aria-checked", "true")
    expect(control).toHaveAttribute("data-state", "checked")
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it("toggles with the keyboard", async () => {
    const user = userEvent.setup()
    render(<Switch aria-label="Airplane mode" />)
    const control = screen.getByRole("switch", { name: "Airplane mode" })
    control.focus()
    await user.keyboard(" ")
    expect(control).toHaveAttribute("aria-checked", "true")
  })

  it("supports controlled checked state", () => {
    function Controlled() {
      const [checked, setChecked] = React.useState(false)
      return (
        <Switch
          aria-label="Airplane mode"
          checked={checked}
          onCheckedChange={setChecked}
        />
      )
    }
    const { rerender } = render(<Controlled />)
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false")
    rerender(
      <Switch aria-label="Airplane mode" checked onCheckedChange={() => {}} />
    )
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true")
  })

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <Switch
        aria-label="Airplane mode"
        disabled
        onCheckedChange={onCheckedChange}
      />
    )
    const control = screen.getByRole("switch", { name: "Airplane mode" })
    expect(control).toBeDisabled()
    await user.click(control)
    expect(control).toHaveAttribute("aria-checked", "false")
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it("merges custom className", () => {
    render(<Switch aria-label="Airplane mode" className="custom-switch" />)
    expect(screen.getByRole("switch")).toHaveClass("custom-switch")
  })

  it("has no axe violations on and off", async () => {
    const { container, rerender } = render(
      <Switch aria-label="Airplane mode" />
    )
    let r = await axe(container)
    expect(r.violations).toEqual([])
    rerender(
      <Switch aria-label="Airplane mode" checked onCheckedChange={() => {}} />
    )
    r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
