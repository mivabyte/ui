import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "../../src/components/ui/button"
import { ButtonGroup } from "../../src/components/ui/button-group"

describe("ButtonGroup", () => {
  it("renders children buttons", () => {
    render(
      <ButtonGroup>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
    expect(screen.getByRole("button", { name: "One" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Two" })).toBeInTheDocument()
  })

  it("renders as a div wrapper", () => {
    render(
      <ButtonGroup data-testid="group">
        <Button>G</Button>
      </ButtonGroup>
    )
    expect(screen.getByTestId("group").tagName).toBe("DIV")
  })

  it("applies base grouping classes", () => {
    render(
      <ButtonGroup data-testid="group">
        <Button>G</Button>
      </ButtonGroup>
    )
    const el = screen.getByTestId("group")
    expect(el.className).toContain("inline-flex")
    expect(el.className).toContain("rounded-md")
    expect(el.className).toContain("border-border")
  })

  it("merges custom className on the wrapper div", () => {
    render(
      <ButtonGroup data-testid="group" className="my-group">
        <Button>G</Button>
      </ButtonGroup>
    )
    const el = screen.getByTestId("group")
    expect(el.className).toContain("my-group")
    expect(el.className).toContain("inline-flex")
  })

  it("forwards extra attributes to wrapper", () => {
    render(
      <ButtonGroup data-testid="group" aria-label="actions">
        <Button>G</Button>
      </ButtonGroup>
    )
    expect(screen.getByTestId("group")).toHaveAttribute("aria-label", "actions")
  })

  it("clicks on grouped buttons fire independently", async () => {
    const user = userEvent.setup()
    const a = vi.fn()
    const b = vi.fn()
    render(
      <ButtonGroup>
        <Button onClick={a}>A</Button>
        <Button onClick={b}>B</Button>
      </ButtonGroup>
    )
    await user.click(screen.getByRole("button", { name: "A" }))
    await user.click(screen.getByRole("button", { name: "B" }))
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(1)
  })

  it("supports disabled button inside group", () => {
    render(
      <ButtonGroup>
        <Button disabled>Off</Button>
        <Button>On</Button>
      </ButtonGroup>
    )
    expect(screen.getByRole("button", { name: "Off" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "On" })).not.toBeDisabled()
  })

  it("renders empty group without crashing", () => {
    render(<ButtonGroup data-testid="empty-group" />)
    expect(screen.getByTestId("empty-group")).toBeInTheDocument()
    expect(screen.getByTestId("empty-group").textContent).toBe("")
  })

  it("renders three buttons in order", () => {
    render(
      <ButtonGroup>
        <Button>First</Button>
        <Button>Second</Button>
        <Button>Third</Button>
      </ButtonGroup>
    )
    const btns = screen.getAllByRole("button")
    expect(btns.map((el) => el.textContent)).toEqual([
      "First",
      "Second",
      "Third",
    ])
  })
})
