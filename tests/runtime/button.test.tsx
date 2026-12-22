import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import { Button, buttonVariants } from "../../src/components/ui/button"

describe("Button", () => {
  it("renders children with button role", () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument()
  })

  it("applies default variant and size classes", () => {
    render(<Button>Def</Button>)
    const el = screen.getByRole("button", { name: "Def" })
    expect(el.className).toContain("bg-primary")
    expect(el.className).toContain("h-9")
  })

  it("applies each variant class", () => {
    const cases: Array<[string, string]> = [
      ["destructive", "bg-destructive"],
      ["outline", "border-input"],
      ["secondary", "bg-secondary"],
      ["ghost", "hover:bg-accent"],
      ["link", "text-primary"],
    ]
    for (const [variant, cls] of cases) {
      const { unmount } = render(
        <Button variant={variant as never}>{variant}</Button>
      )
      expect(screen.getByRole("button", { name: variant }).className).toContain(
        cls
      )
      unmount()
    }
  })

  it("applies each size class", () => {
    const cases: Array<[string, string]> = [
      ["sm", "h-8"],
      ["lg", "h-10"],
      ["icon", "w-9"],
    ]
    for (const [size, cls] of cases) {
      const { unmount } = render(<Button size={size as never}>S-{size}</Button>)
      expect(
        screen.getByRole("button", { name: `S-${size}` }).className
      ).toContain(cls)
      unmount()
    }
  })

  it("merges custom className on the button element", () => {
    render(<Button className="custom-btn">C</Button>)
    const el = screen.getByRole("button", { name: "C" })
    expect(el.className).toContain("custom-btn")
    expect(el.className).toContain("inline-flex")
  })

  it("buttonVariants helper respects defaultVariants", () => {
    const cls = buttonVariants({})
    expect(cls).toContain("bg-primary")
    expect(cls).toContain("h-9")
  })

  it("calls onClick on user click", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Go</Button>)
    await user.click(screen.getByRole("button", { name: "Go" }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("does not fire onClick when disabled", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Nope
      </Button>
    )
    const el = screen.getByRole("button", { name: "Nope" })
    expect(el).toBeDisabled()
    await user.click(el)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("supports asChild rendering a link", () => {
    render(
      <Button asChild>
        <a href="/x">LinkBtn</a>
      </Button>
    )
    const el = screen.getByRole("link", { name: "LinkBtn" })
    expect(el).toHaveAttribute("href", "/x")
    expect(el.className).toContain("inline-flex")
  })

  it("forwards ref to the button element", () => {
    const ref = React.createRef<HTMLButtonElement>()
    render(<Button ref={ref}>R</Button>)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })

  it("submits forms as submit type when specified", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Send</Button>
      </form>
    )
    const user = userEvent.setup()
    await user.click(screen.getByRole("button", { name: "Send" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("has no axe violations", async () => {
    const { container } = render(<Button>Accessible</Button>)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
