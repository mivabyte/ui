import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import { Input } from "../../src/components/ui/input"

describe("Input", () => {
  it("renders a textbox with placeholder and default type", () => {
    render(<Input placeholder="Type here" aria-label="Name" />)
    const input = screen.getByRole("textbox", { name: "Name" })
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute("placeholder", "Type here")
    expect(input).not.toHaveAttribute("type", "password")
  })

  it("respects explicit types", () => {
    const { rerender } = render(<Input aria-label="Secret" type="password" />)
    expect(screen.getByLabelText("Secret")).toHaveAttribute("type", "password")

    rerender(<Input aria-label="Age" type="number" />)
    expect(screen.getByLabelText("Age")).toHaveAttribute("type", "number")

    rerender(<Input aria-label="Mail" type="email" />)
    expect(screen.getByLabelText("Mail")).toHaveAttribute("type", "email")
  })

  it("supports uncontrolled input with defaultValue", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Input aria-label="Nickname" defaultValue="ada" onChange={onChange} />
    )
    const input = screen.getByRole("textbox", { name: "Nickname" })
    expect(input).toHaveValue("ada")
    await user.type(input, "!")
    expect(input).toHaveValue("ada!")
    expect(onChange).toHaveBeenCalled()
  })

  it("supports controlled value and onChange", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState("")
      return (
        <Input
          aria-label="Controlled"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      )
    }
    render(<Controlled />)
    const input = screen.getByRole("textbox", { name: "Controlled" })
    await user.type(input, "hello")
    expect(input).toHaveValue("hello")
  })

  it("handles disabled state", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Input aria-label="Disabled" disabled onChange={onChange} />)
    const input = screen.getByRole("textbox", { name: "Disabled" })
    expect(input).toBeDisabled()
    expect(input.className).toContain("disabled:opacity-50")
    await user.type(input, "nope")
    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue("")
  })

  it("supports required, readOnly, maxLength, and aria-invalid", () => {
    render(
      <Input
        aria-label="Code"
        required
        readOnly
        maxLength={4}
        aria-invalid="true"
        defaultValue="1234"
      />
    )
    const input = screen.getByRole("textbox", { name: "Code" })
    expect(input).toBeRequired()
    expect(input).toHaveAttribute("readonly")
    expect(input).toHaveAttribute("maxLength", "4")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveValue("1234")
  })

  it("merges custom className without dropping base styles", () => {
    render(<Input aria-label="Styled" className="custom-input" />)
    const input = screen.getByRole("textbox", { name: "Styled" })
    expect(input.className).toContain("custom-input")
    expect(input.className).toContain("rounded-md")
    expect(input.className).toContain("border-input")
  })

  it("forwards refs to the input element", () => {
    const ref = React.createRef<HTMLInputElement>()
    render(<Input ref={ref} aria-label="Ref" />)
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
    expect(ref.current).toBe(screen.getByRole("textbox", { name: "Ref" }))
  })

  it("clears back to an empty value deterministically", async () => {
    const user = userEvent.setup()
    render(<Input aria-label="Clearable" defaultValue="abc" />)
    const input = screen.getByRole("textbox", { name: "Clearable" })
    await user.clear(input)
    expect(input).toHaveValue("")
  })

  it("has no axe violations for a labelled input", async () => {
    const { container } = render(
      <div>
        <label htmlFor="axe-input">Username</label>
        <Input id="axe-input" placeholder="jdoe" />
      </div>
    )
    expect(screen.getByLabelText("Username")).toBeInTheDocument()
    const result = await axe(container)
    expect(result.violations).toEqual([])
  })
})
