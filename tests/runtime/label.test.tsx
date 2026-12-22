import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Label } from "../../src/components/ui/label"

describe("Label", () => {
  it("renders a label element with text", () => {
    render(<Label data-testid="label">Username</Label>)
    const label = screen.getByTestId("label")
    expect(label.tagName).toBe("LABEL")
    expect(label).toHaveTextContent("Username")
  })

  it("associates with a control via htmlFor and focuses it on click", async () => {
    const user = userEvent.setup()
    render(
      <div>
        <Label htmlFor="label-input">Email</Label>
        <input id="label-input" type="text" />
      </div>
    )
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toBeInTheDocument()
    await user.click(screen.getByText("Email"))
    expect(input).toHaveFocus()
  })

  it("wraps a control implicitly when nested", () => {
    render(
      <Label data-testid="label">
        Accept terms
        <input type="checkbox" aria-label="Accept terms" />
      </Label>
    )
    expect(screen.getByRole("checkbox")).toBeInTheDocument()
    expect(screen.getByTestId("label")).toHaveTextContent("Accept terms")
  })

  it("applies base label styles", () => {
    render(<Label data-testid="label">Name</Label>)
    const label = screen.getByTestId("label")
    expect(label.className).toContain("text-sm")
    expect(label.className).toContain("font-medium")
  })

  it("merges custom className without dropping base styles", () => {
    render(
      <Label data-testid="label" className="custom-label">
        Name
      </Label>
    )
    const label = screen.getByTestId("label")
    expect(label.className).toContain("custom-label")
    expect(label.className).toContain("text-sm")
  })

  it("supports asChild to render a custom element", () => {
    render(
      <Label asChild data-testid="label">
        <span data-testid="custom-label-el">Custom label</span>
      </Label>
    )
    const el = screen.getByTestId("custom-label-el")
    expect(el.tagName).toBe("SPAN")
    expect(el).toHaveTextContent("Custom label")
    expect(el.className).toContain("text-sm")
  })

  it("forwards refs to the label element", () => {
    const ref = React.createRef<HTMLLabelElement>()
    render(<Label ref={ref}>Name</Label>)
    expect(ref.current).toBeInstanceOf(HTMLLabelElement)
    expect(ref.current?.textContent).toBe("Name")
  })

  it("renders required markers and help text as children", () => {
    render(
      <Label data-testid="label">
        Password <span aria-hidden="true">*</span>
      </Label>
    )
    expect(screen.getByTestId("label")).toHaveTextContent("Password *")
  })
})
