import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import { Checkbox } from "../../src/components/ui/checkbox"

describe("Checkbox", () => {
  it("renders with checkbox role unchecked by default", () => {
    render(<Checkbox aria-label="Accept" />)
    const el = screen.getByRole("checkbox", { name: "Accept" })
    expect(el).toHaveAttribute("data-state", "unchecked")
  })

  it("toggles on click uncontrolled", async () => {
    const user = userEvent.setup()
    render(<Checkbox aria-label="Toggle me" />)
    const el = screen.getByRole("checkbox", { name: "Toggle me" })
    await user.click(el)
    expect(el).toHaveAttribute("data-state", "checked")
    await user.click(el)
    expect(el).toHaveAttribute("data-state", "unchecked")
  })

  it("calls onCheckedChange with new value", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Cb" onCheckedChange={onCheckedChange} />)
    await user.click(screen.getByRole("checkbox", { name: "Cb" }))
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it("supports controlled checked prop", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [checked, setChecked] = React.useState<boolean>(false)
      return (
        <Checkbox
          aria-label="Controlled"
          checked={checked}
          onCheckedChange={(v) => setChecked(v === true)}
        />
      )
    }
    render(<Controlled />)
    const el = screen.getByRole("checkbox", { name: "Controlled" })
    expect(el).toHaveAttribute("data-state", "unchecked")
    await user.click(el)
    expect(el).toHaveAttribute("data-state", "checked")
  })

  it("supports defaultChecked uncontrolled", () => {
    render(<Checkbox aria-label="Def" defaultChecked />)
    expect(screen.getByRole("checkbox", { name: "Def" })).toHaveAttribute(
      "data-state",
      "checked"
    )
  })

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <Checkbox aria-label="Dis" disabled onCheckedChange={onCheckedChange} />
    )
    const el = screen.getByRole("checkbox", { name: "Dis" })
    expect(el).toBeDisabled()
    await user.click(el)
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(el).toHaveAttribute("data-state", "unchecked")
  })

  it("toggles via keyboard Space", async () => {
    const user = userEvent.setup()
    render(<Checkbox aria-label="Keys" />)
    const el = screen.getByRole("checkbox", { name: "Keys" })
    el.focus()
    await user.keyboard(" ")
    expect(el).toHaveAttribute("data-state", "checked")
  })

  it("merges custom className on root", () => {
    render(<Checkbox aria-label="Cls" className="my-check" />)
    expect(screen.getByRole("checkbox", { name: "Cls" }).className).toContain(
      "my-check"
    )
  })

  it("shows check icon when checked", () => {
    render(<Checkbox aria-label="Icon" defaultChecked />)
    const el = screen.getByRole("checkbox", { name: "Icon" })
    expect(el.querySelector("svg")).not.toBeNull()
  })

  it("forwards ref to root button", () => {
    const ref = React.createRef<HTMLButtonElement>()
    render(<Checkbox ref={ref} aria-label="R" />)
    expect(ref.current).not.toBeNull()
  })

  it("has no axe violations", async () => {
    const { container } = render(<Checkbox aria-label="A11y check" />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
