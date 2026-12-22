import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Item } from "../../src/components/ui/item"

describe("Item", () => {
  it("renders children inside a div", () => {
    render(<Item data-testid="item">Profile settings</Item>)
    const item = screen.getByTestId("item")
    expect(item.tagName).toBe("DIV")
    expect(item).toHaveTextContent("Profile settings")
  })

  it("applies base interactive styles", () => {
    render(<Item data-testid="item">Row</Item>)
    const item = screen.getByTestId("item")
    expect(item.className).toContain("cursor-pointer")
    expect(item.className).toContain("rounded-md")
    expect(item.className).toContain("hover:bg-accent")
  })

  it("merges custom className without dropping base styles", () => {
    render(
      <Item data-testid="item" className="custom-item">
        Row
      </Item>
    )
    const item = screen.getByTestId("item")
    expect(item.className).toContain("custom-item")
    expect(item.className).toContain("cursor-pointer")
  })

  it("fires onClick when activated", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Item data-testid="item" onClick={onClick}>
        Clickable row
      </Item>
    )
    await user.click(screen.getByTestId("item"))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("supports keyboard activation through a key handler", async () => {
    const user = userEvent.setup()
    const onKeyDown = vi.fn()
    render(
      <Item data-testid="item" tabIndex={0} onKeyDown={onKeyDown}>
        Focusable row
      </Item>
    )
    const item = screen.getByTestId("item")
    item.focus()
    expect(item).toHaveFocus()
    await user.keyboard("{Enter}")
    expect(onKeyDown).toHaveBeenCalledTimes(1)
  })

  it("passes through roles and aria attributes", () => {
    render(
      <Item data-testid="item" role="option" aria-selected="true">
        Option
      </Item>
    )
    expect(screen.getByRole("option", { name: "Option" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
  })

  it("renders rich children such as icons and shortcuts", () => {
    render(
      <Item data-testid="item">
        <span data-testid="icon">*</span>
        <span>Command palette</span>
        <kbd data-testid="shortcut">⌘K</kbd>
      </Item>
    )
    expect(screen.getByTestId("icon")).toHaveTextContent("*")
    expect(screen.getByTestId("shortcut")).toHaveTextContent("⌘K")
    expect(screen.getByTestId("item")).toHaveTextContent("Command palette")
  })

  it("renders an empty container when given no children", () => {
    render(<Item data-testid="item" />)
    const item = screen.getByTestId("item")
    expect(item).toBeInTheDocument()
    expect(item).toBeEmptyDOMElement()
  })
})
