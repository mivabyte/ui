import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { InputGroup } from "../../src/components/ui/input-group"
import { Input } from "../../src/components/ui/input"
import { Label } from "../../src/components/ui/label"

describe("InputGroup", () => {
  it("renders children inside the group container", () => {
    render(
      <InputGroup data-testid="group">
        <Label htmlFor="grouped-input">Search</Label>
        <Input id="grouped-input" placeholder="Search..." />
      </InputGroup>
    )
    const group = screen.getByTestId("group")
    expect(group).toBeInTheDocument()
    expect(group.tagName).toBe("DIV")
    expect(screen.getByLabelText("Search")).toBeInTheDocument()
    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument()
  })

  it("applies base group styles", () => {
    render(<InputGroup data-testid="group" />)
    const group = screen.getByTestId("group")
    expect(group.className).toContain("flex")
    expect(group.className).toContain("rounded-md")
    expect(group.className).toContain("border-input")
    expect(group.className).toContain("shadow-sm")
  })

  it("merges custom className without dropping base styles", () => {
    render(<InputGroup data-testid="group" className="custom-group" />)
    const group = screen.getByTestId("group")
    expect(group.className).toContain("custom-group")
    expect(group.className).toContain("flex")
    expect(group.className).toContain("rounded-md")
  })

  it("passes through extra props", () => {
    render(
      <InputGroup
        data-testid="group"
        id="search-group"
        role="group"
        aria-label="Search group"
      />
    )
    const group = screen.getByTestId("group")
    expect(group).toHaveAttribute("id", "search-group")
    expect(group).toHaveAttribute("role", "group")
    expect(group).toHaveAttribute("aria-label", "Search group")
  })

  it("renders multiple controls in order", () => {
    render(
      <InputGroup data-testid="group">
        <span data-testid="prefix">$</span>
        <Input aria-label="Amount" placeholder="0.00" />
        <button type="button">Apply</button>
      </InputGroup>
    )
    const group = screen.getByTestId("group")
    expect(group.children).toHaveLength(3)
    expect(screen.getByTestId("prefix")).toHaveTextContent("$")
    expect(screen.getByRole("textbox", { name: "Amount" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument()
  })

  it("renders an empty container when given no children", () => {
    render(<InputGroup data-testid="group" />)
    const group = screen.getByTestId("group")
    expect(group).toBeInTheDocument()
    expect(group).toBeEmptyDOMElement()
  })
})
