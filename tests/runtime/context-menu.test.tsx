import * as React from "react"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "../../src/components/ui/context-menu"

function BasicMenu(onAction?: (v: string) => void) {
  return (
    <ContextMenu>
      <ContextMenuTrigger data-testid="trigger">
        Right click me
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>Actions</ContextMenuLabel>
        <ContextMenuItem onSelect={() => onAction?.("copy")}>
          Copy
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => onAction?.("paste")}>
          Paste
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem disabled>Danger</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

async function openMenu() {
  fireEvent.contextMenu(screen.getByTestId("trigger"))
  await waitFor(() => {
    expect(screen.getByRole("menu")).toBeInTheDocument()
  })
}

describe("ContextMenu", () => {
  it("renders trigger text", () => {
    render(BasicMenu())
    expect(screen.getByTestId("trigger")).toHaveTextContent("Right click me")
  })

  it("opens menu on right-click with items", async () => {
    render(BasicMenu())
    await openMenu()
    expect(screen.getByRole("menuitem", { name: "Copy" })).toBeInTheDocument()
    expect(screen.getByRole("menuitem", { name: "Paste" })).toBeInTheDocument()
  })

  it("fires onSelect when item clicked", async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    render(BasicMenu(onAction))
    await openMenu()
    await user.click(screen.getByRole("menuitem", { name: "Copy" }))
    expect(onAction).toHaveBeenCalledWith("copy")
  })

  it("renders label and separator", async () => {
    render(BasicMenu())
    await openMenu()
    expect(screen.getByText("Actions")).toBeInTheDocument()
    expect(document.querySelector('[role="separator"]')).not.toBeNull()
  })

  it("disabled item has disabled state", async () => {
    render(BasicMenu())
    await openMenu()
    expect(screen.getByRole("menuitem", { name: "Danger" })).toHaveAttribute(
      "data-disabled",
      ""
    )
  })

  it("supports checkbox items toggling", async () => {
    const user = userEvent.setup()
    function WithCheck() {
      const [checked, setChecked] = React.useState(false)
      return (
        <ContextMenu>
          <ContextMenuTrigger data-testid="trigger">Area</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuCheckboxItem
              checked={checked}
              onCheckedChange={(v) => setChecked(v === true)}
            >
              Show grid
            </ContextMenuCheckboxItem>
          </ContextMenuContent>
        </ContextMenu>
      )
    }
    render(<WithCheck />)
    await openMenu()
    const item = screen.getByRole("menuitemcheckbox", { name: "Show grid" })
    expect(item).toHaveAttribute("data-state", "unchecked")
    await user.click(item)
    await openMenu()
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Show grid" })
    ).toHaveAttribute("data-state", "checked")
  })

  it("supports radio group selection", async () => {
    const user = userEvent.setup()
    function WithRadio() {
      const [value, setValue] = React.useState("a")
      return (
        <ContextMenu>
          <ContextMenuTrigger data-testid="trigger">Area</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuRadioGroup value={value} onValueChange={setValue}>
              <ContextMenuRadioItem value="a">Option A</ContextMenuRadioItem>
              <ContextMenuRadioItem value="b">Option B</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuContent>
        </ContextMenu>
      )
    }
    render(<WithRadio />)
    await openMenu()
    await user.click(screen.getByRole("menuitemradio", { name: "Option B" }))
    await openMenu()
    expect(
      screen.getByRole("menuitemradio", { name: "Option B" })
    ).toHaveAttribute("data-state", "checked")
  })

  it("renders shortcut text", async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger data-testid="trigger">Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>
            Save <ContextMenuShortcut>⌘S</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    )
    await openMenu()
    expect(screen.getByText("⌘S")).toBeInTheDocument()
  })

  it("merges className on content", async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger data-testid="trigger">Area</ContextMenuTrigger>
        <ContextMenuContent className="menu-extra">
          <ContextMenuItem>Hi</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    )
    await openMenu()
    expect(screen.getByRole("menu").className).toContain("menu-extra")
  })

  it("closes on Escape", async () => {
    const user = userEvent.setup()
    render(BasicMenu())
    await openMenu()
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull()
    })
  })

  it("has no axe violations on trigger alone", async () => {
    const { container } = render(BasicMenu())
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
