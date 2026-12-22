import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../../src/components/ui/dropdown-menu"

function BasicMenu({ onSelectEdit }: { onSelectEdit?: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={onSelectEdit}>
            Edit <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem disabled>Delete</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

describe("DropdownMenu", () => {
  it("renders a trigger and keeps the menu hidden until opened", () => {
    render(<BasicMenu />)
    expect(
      screen.getByRole("button", { name: "Open menu" })
    ).toBeInTheDocument()
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    expect(screen.queryByText("Edit")).not.toBeInTheDocument()
  })

  it("opens on trigger click showing label, items, separator, and shortcut", async () => {
    const user = userEvent.setup()
    render(<BasicMenu />)
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    const menu = await screen.findByRole("menu")
    expect(menu).toBeInTheDocument()
    expect(screen.getByText("Actions")).toBeInTheDocument()
    expect(screen.getByRole("menuitem", { name: /Edit/ })).toBeInTheDocument()
    expect(screen.getByText("⌘E")).toBeInTheDocument()
    expect(screen.getByRole("separator")).toBeInTheDocument()
  })

  it("fires onSelect and closes the menu when an item is chosen", async () => {
    const user = userEvent.setup()
    const onSelectEdit = vi.fn()
    render(<BasicMenu onSelectEdit={onSelectEdit} />)
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    await user.click(await screen.findByRole("menuitem", { name: /Edit/ }))
    expect(onOpenChangeFired(onSelectEdit)).toBe(true)
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    })
    function onOpenChangeFired(fn: ReturnType<typeof vi.fn>) {
      return fn.mock.calls.length === 1
    }
  })

  it("does not fire onSelect for a disabled item", async () => {
    const user = userEvent.setup()
    const onSelectDelete = vi.fn()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem disabled onSelect={onSelectDelete}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    const item = await screen.findByText("Delete")
    expect(item).toHaveAttribute("aria-disabled", "true")
    await user.click(item)
    expect(onSelectDelete).not.toHaveBeenCalled()
  })

  it("toggles a controlled checkbox item", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    function ControlledCheck() {
      const [checked, setChecked] = React.useState(false)
      return (
        <DropdownMenu>
          <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuCheckboxItem
              checked={checked}
              onCheckedChange={(v) => {
                onCheckedChange(v)
                setChecked(v === true)
              }}
            >
              Show grid
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
    render(<ControlledCheck />)
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    const item = await screen.findByRole("menuitemcheckbox", {
      name: "Show grid",
    })
    expect(item).toHaveAttribute("aria-checked", "false")
    await user.click(item)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    })
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    await waitFor(() => {
      expect(
        screen.getByRole("menuitemcheckbox", { name: "Show grid" })
      ).toHaveAttribute("aria-checked", "true")
    })
  })

  it("selects a radio item within a radio group", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    function ControlledRadio() {
      const [value, setValue] = React.useState("a")
      return (
        <DropdownMenu>
          <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuRadioGroup
              value={value}
              onValueChange={(v) => {
                setValue(v)
                onValueChange(v)
              }}
            >
              <DropdownMenuRadioItem value="a">Option A</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="b">Option B</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
    render(<ControlledRadio />)
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    await user.click(
      await screen.findByRole("menuitemradio", { name: "Option B" })
    )
    expect(onValueChange).toHaveBeenCalledWith("b")
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    })
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    await waitFor(() => {
      expect(
        screen.getByRole("menuitemradio", { name: "Option B" })
      ).toHaveAttribute("aria-checked", "true")
    })
  })

  it("applies the inset class when inset is set", async () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem inset data-testid="inset-item">
            Inset item
          </DropdownMenuItem>
          <DropdownMenuLabel inset data-testid="inset-label">
            Inset label
          </DropdownMenuLabel>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    expect(await screen.findByTestId("inset-item")).toHaveClass("pl-8")
    expect(screen.getByTestId("inset-label")).toHaveClass("pl-8")
  })

  it("merges custom className on content and items", async () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent className="custom-menu" data-testid="menu-content">
          <DropdownMenuItem className="custom-item">Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    const content = await screen.findByTestId("menu-content")
    expect(content.className).toContain("custom-menu")
    expect(content.className).toContain("bg-popover")
    expect(screen.getByRole("menuitem").className).toContain("custom-item")
  })

  it("closes on Escape and reports open state changes", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <DropdownMenu onOpenChange={onOpenChange}>
        <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    await screen.findByRole("menu")
    expect(onOpenChange).toHaveBeenCalledWith(true)
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("opens with Enter on a focused trigger and supports asChild triggers", async () => {
    const user = userEvent.setup()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <a href="#menu-link">Menu link</a>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    const trigger = screen.getByRole("link", { name: "Menu link" })
    trigger.focus()
    await user.keyboard("{Enter}")
    expect(await screen.findByRole("menu")).toBeInTheDocument()
  })

  it("forwards refs to content and items", () => {
    const contentRef = React.createRef<HTMLDivElement>()
    const itemRef = React.createRef<HTMLDivElement>()
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent ref={contentRef}>
          <DropdownMenuItem ref={itemRef}>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    expect(contentRef.current).toBeInstanceOf(HTMLDivElement)
    expect(itemRef.current?.textContent).toBe("Item")
  })

  it("renders a submenu trigger with indicator content", async () => {
    const user = userEvent.setup()
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger inset data-testid="sub-trigger-inset">
              More options
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Nested item</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    const subTrigger = await screen.findByText("More options")
    expect(subTrigger).toBeInTheDocument()
    expect(screen.getByTestId("sub-trigger-inset")).toHaveClass("pl-8")
    await user.hover(subTrigger)
    expect(await screen.findByText("Nested item")).toBeInTheDocument()
  })

  it("has no axe violations when open", async () => {
    const user = userEvent.setup()
    render(
      <main>
        <BasicMenu />
      </main>
    )
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    await screen.findByRole("menu")
    // The menu content renders in a body-level portal outside <main>, so the
    // page-structure "region" rule is disabled; all other rules still apply.
    const result = await axe(document.body, {
      rules: { region: { enabled: false } },
    })
    expect(result.violations).toEqual([])
  })
})
