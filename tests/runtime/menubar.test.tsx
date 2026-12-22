import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "../../src/components/ui/menubar"

function BasicMenubar({ onSelectNew }: { onSelectNew?: () => void }) {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarLabel>File actions</MenubarLabel>
          <MenubarSeparator />
          <MenubarGroup>
            <MenubarItem onSelect={onSelectNew}>
              New <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled>Delete</MenubarItem>
          </MenubarGroup>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Undo</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}

describe("Menubar", () => {
  it("renders a menubar with triggers", () => {
    render(<BasicMenubar />)
    expect(screen.getByRole("menubar")).toBeInTheDocument()
    expect(screen.getByRole("menuitem", { name: "File" })).toBeInTheDocument()
    expect(screen.getByRole("menuitem", { name: "Edit" })).toBeInTheDocument()
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })

  it("opens a menu on trigger click with label, items, and shortcut", async () => {
    const user = userEvent.setup()
    render(<BasicMenubar />)
    await user.click(screen.getByRole("menuitem", { name: "File" }))
    expect(await screen.findByRole("menu")).toBeInTheDocument()
    expect(screen.getByText("File actions")).toBeInTheDocument()
    expect(screen.getByRole("menuitem", { name: /New/ })).toBeInTheDocument()
    expect(screen.getByText("⌘N")).toBeInTheDocument()
    expect(screen.getByRole("separator")).toBeInTheDocument()
  })

  it("fires onSelect and closes the menu when an item is chosen", async () => {
    const user = userEvent.setup()
    const onSelectNew = vi.fn()
    render(<BasicMenubar onSelectNew={onSelectNew} />)
    await user.click(screen.getByRole("menuitem", { name: "File" }))
    await user.click(await screen.findByRole("menuitem", { name: /New/ }))
    expect(onSelectNew).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    })
  })

  it("does not fire onSelect for a disabled item", async () => {
    const user = userEvent.setup()
    const onSelectDelete = vi.fn()
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem disabled onSelect={onSelectDelete}>
              Delete
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    )
    await user.click(screen.getByRole("menuitem", { name: "File" }))
    const item = await screen.findByText("Delete")
    expect(item).toHaveAttribute("aria-disabled", "true")
    await user.click(item)
    expect(onSelectDelete).not.toHaveBeenCalled()
  })

  it("toggles a controlled checkbox item", async () => {
    const user = userEvent.setup()
    function ControlledCheck() {
      const [checked, setChecked] = React.useState(false)
      return (
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem
                checked={checked}
                onCheckedChange={(v) => setChecked(v === true)}
              >
                Show sidebar
              </MenubarCheckboxItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      )
    }
    render(<ControlledCheck />)
    await user.click(screen.getByRole("menuitem", { name: "View" }))
    const item = await screen.findByRole("menuitemcheckbox", {
      name: "Show sidebar",
    })
    expect(item).toHaveAttribute("aria-checked", "false")
    await user.click(item)
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    })
    await user.click(screen.getByRole("menuitem", { name: "View" }))
    await waitFor(() => {
      expect(
        screen.getByRole("menuitemcheckbox", { name: "Show sidebar" })
      ).toHaveAttribute("aria-checked", "true")
    })
  })

  it("selects a radio item within a radio group", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    function ControlledRadio() {
      const [value, setValue] = React.useState("light")
      return (
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>Theme</MenubarTrigger>
            <MenubarContent>
              <MenubarRadioGroup
                value={value}
                onValueChange={(v) => {
                  setValue(v)
                  onValueChange(v)
                }}
              >
                <MenubarRadioItem value="light">Light</MenubarRadioItem>
                <MenubarRadioItem value="dark">Dark</MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      )
    }
    render(<ControlledRadio />)
    await user.click(screen.getByRole("menuitem", { name: "Theme" }))
    await user.click(await screen.findByRole("menuitemradio", { name: "Dark" }))
    expect(onValueChange).toHaveBeenCalledWith("dark")
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    })
    await user.click(screen.getByRole("menuitem", { name: "Theme" }))
    await waitFor(() => {
      expect(
        screen.getByRole("menuitemradio", { name: "Dark" })
      ).toHaveAttribute("aria-checked", "true")
    })
  })

  it("applies the inset class when inset is set", async () => {
    const user = userEvent.setup()
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem inset data-testid="inset-item">
              Inset item
            </MenubarItem>
            <MenubarLabel inset data-testid="inset-label">
              Inset label
            </MenubarLabel>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    )
    await user.click(screen.getByRole("menuitem", { name: "File" }))
    expect(await screen.findByTestId("inset-item")).toHaveClass("pl-8")
    expect(screen.getByTestId("inset-label")).toHaveClass("pl-8")
  })

  it("closes the open menu on Escape", async () => {
    const user = userEvent.setup()
    render(<BasicMenubar />)
    await user.click(screen.getByRole("menuitem", { name: "File" }))
    await screen.findByRole("menu")
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    })
  })

  it("merges custom className on menubar, trigger, and content", async () => {
    const user = userEvent.setup()
    render(
      <Menubar className="custom-menubar" data-testid="menubar">
        <MenubarMenu>
          <MenubarTrigger className="custom-trigger">File</MenubarTrigger>
          <MenubarContent className="custom-content">
            <MenubarItem>Item</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    )
    expect(screen.getByTestId("menubar").className).toContain("custom-menubar")
    expect(screen.getByRole("menuitem", { name: "File" }).className).toContain(
      "custom-trigger"
    )
    await user.click(screen.getByRole("menuitem", { name: "File" }))
    expect((await screen.findByRole("menu")).className).toContain(
      "custom-content"
    )
  })

  it("forwards refs to menubar and trigger", () => {
    const barRef = React.createRef<HTMLDivElement>()
    const triggerRef = React.createRef<HTMLButtonElement>()
    render(
      <Menubar ref={barRef}>
        <MenubarMenu>
          <MenubarTrigger ref={triggerRef}>File</MenubarTrigger>
        </MenubarMenu>
      </Menubar>
    )
    expect(barRef.current).toBeInstanceOf(HTMLDivElement)
    expect(triggerRef.current).toBeInstanceOf(HTMLButtonElement)
    expect(triggerRef.current?.textContent).toBe("File")
  })

  it("renders a submenu trigger", async () => {
    const user = userEvent.setup()
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Email link</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    )
    await user.click(screen.getByRole("menuitem", { name: "File" }))
    const subTrigger = await screen.findByText("Share")
    await user.hover(subTrigger)
    expect(await screen.findByText("Email link")).toBeInTheDocument()
  })

  it("has no axe violations with a menu open", async () => {
    const user = userEvent.setup()
    render(
      <main>
        <BasicMenubar />
      </main>
    )
    await user.click(screen.getByRole("menuitem", { name: "File" }))
    await screen.findByRole("menu")
    // The menu content renders in a body-level portal outside <main>, so the
    // page-structure "region" rule is disabled; all other rules still apply.
    const result = await axe(document.body, {
      rules: { region: { enabled: false } },
    })
    expect(result.violations).toEqual([])
  })
})
