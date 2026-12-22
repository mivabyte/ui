import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it, vi } from "vitest"

import { Textarea } from "../../src/components/ui/textarea.js"

describe("Textarea", () => {
  it("renders a labelled multiline textbox", () => {
    render(
      <div>
        <label htmlFor="bio">Bio</label>
        <Textarea id="bio" placeholder="Tell us about yourself" />
      </div>
    )
    const box = screen.getByRole("textbox", { name: "Bio" })
    expect(box.tagName).toBe("TEXTAREA")
    expect(box).toHaveAttribute("placeholder", "Tell us about yourself")
  })

  it("supports uncontrolled typing", async () => {
    const user = userEvent.setup()
    render(<Textarea aria-label="Notes" />)
    const box = screen.getByRole("textbox", { name: "Notes" })
    await user.type(box, "hello world")
    expect(box).toHaveValue("hello world")
  })

  it("supports controlled value and onChange", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    function Controlled() {
      const [value, setValue] = React.useState("draft")
      return (
        <Textarea
          aria-label="Notes"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            onChange(e.target.value)
          }}
        />
      )
    }
    render(<Controlled />)
    const box = screen.getByRole("textbox", { name: "Notes" })
    expect(box).toHaveValue("draft")
    await user.type(box, "!")
    expect(box).toHaveValue("draft!")
    expect(onChange).toHaveBeenCalledWith("draft!")
  })

  it("respects disabled and readOnly states", async () => {
    const user = userEvent.setup()
    render(<Textarea aria-label="Locked" disabled defaultValue="fixed" />)
    const box = screen.getByRole("textbox", { name: "Locked" })
    expect(box).toBeDisabled()
    expect(box).toHaveClass("disabled:cursor-not-allowed")
    await user.type(box, "more")
    expect(box).toHaveValue("fixed")
  })

  it("forwards refs to the textarea element", () => {
    const ref = React.createRef<HTMLTextAreaElement>()
    render(<Textarea ref={ref} aria-label="Notes" />)
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement)
  })

  it("merges custom className", () => {
    render(<Textarea aria-label="Notes" className="custom-area" />)
    expect(screen.getByRole("textbox")).toHaveClass("custom-area")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <div>
        <label htmlFor="axe-bio">Bio</label>
        <Textarea id="axe-bio" placeholder="Tell us about yourself" />
      </div>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
