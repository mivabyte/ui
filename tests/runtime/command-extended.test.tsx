import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "../../src/components/ui/command"

describe("Command extended", () => {
  it("renders command root with base layout classes", () => {
    const { container } = render(
      <Command>
        <CommandList />
      </Command>
    )
    const root = container.firstChild as HTMLElement
    expect(root.className).toContain("flex")
    expect(root.className).toContain("bg-popover")
  })

  it("merges custom className on Command", () => {
    const { container } = render(<Command className="cmd-extra" />)
    expect((container.firstChild as HTMLElement).className).toContain(
      "cmd-extra"
    )
  })

  it("renders input with placeholder and search icon", () => {
    render(
      <Command>
        <CommandInput placeholder="Find..." aria-label="Find" />
      </Command>
    )
    expect(screen.getByPlaceholderText("Find...")).toBeInTheDocument()
    expect(document.querySelector("[cmdk-input-wrapper]")).not.toBeNull()
    expect(document.querySelector("[cmdk-input-wrapper] svg")).not.toBeNull()
  })

  it("input forwards disabled state", () => {
    render(
      <Command>
        <CommandInput placeholder="x" aria-label="x" disabled />
      </Command>
    )
    expect(screen.getByRole("combobox")).toBeDisabled()
  })

  it("merges className on CommandList", () => {
    render(
      <Command>
        <CommandList data-testid="clist" className="list-extra">
          <CommandItem>Hi</CommandItem>
        </CommandList>
      </Command>
    )
    expect(screen.getByTestId("clist").className).toContain("list-extra")
    expect(screen.getByTestId("clist").className).toContain("max-h-[300px]")
  })

  it("renders group heading", () => {
    render(
      <Command>
        <CommandList>
          <CommandGroup heading="Settings">
            <CommandItem>Theme</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    )
    expect(screen.getByText("Settings")).toBeInTheDocument()
    expect(screen.getByText("Theme")).toBeInTheDocument()
  })

  it("fires onSelect on item click", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <Command>
        <CommandList>
          <CommandGroup heading="G">
            <CommandItem onSelect={onSelect}>Pick me</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    )
    await user.click(screen.getByText("Pick me"))
    expect(onSelect).toHaveBeenCalled()
  })

  it("disabled item does not fire onSelect", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <Command>
        <CommandList>
          <CommandItem disabled onSelect={onSelect}>
            Off
          </CommandItem>
        </CommandList>
      </Command>
    )
    await user.click(screen.getByText("Off"))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it("merges className on CommandItem", () => {
    render(
      <Command>
        <CommandList>
          <CommandItem className="item-extra">It</CommandItem>
        </CommandList>
      </Command>
    )
    expect(screen.getByText("It").className).toContain("item-extra")
  })

  it("renders separator and shortcut", () => {
    render(
      <Command>
        <CommandList>
          <CommandGroup heading="A">
            <CommandItem>
              Save <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator data-testid="sep" />
        </CommandList>
      </Command>
    )
    expect(screen.getByText("⌘S").className).toContain("ml-auto")
    expect(screen.getByTestId("sep")).toBeInTheDocument()
  })

  it("filters items and shows empty state", async () => {
    const user = userEvent.setup()
    render(
      <Command>
        <CommandInput placeholder="Q" aria-label="Q" />
        <CommandList>
          <CommandEmpty>Nothing</CommandEmpty>
          <CommandGroup heading="Fruits">
            <CommandItem>Mango</CommandItem>
            <CommandItem>Kiwi</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    )
    await user.type(screen.getByRole("combobox"), "zzz")
    await waitFor(() => {
      expect(screen.getByText("Nothing")).toBeInTheDocument()
    })
  })

  it("closed CommandDialog renders nothing", () => {
    render(
      <CommandDialog open={false}>
        <CommandInput placeholder="x" aria-label="x" />
      </CommandDialog>
    )
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("forwards ref to Command root", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(<Command ref={ref} />)
    expect(ref.current).not.toBeNull()
  })

  it("has no axe violations for simple palette", async () => {
    const { container } = render(
      <Command>
        <CommandInput placeholder="Search" aria-label="Search" />
        <CommandList>
          <CommandGroup heading="G">
            <CommandItem>One</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
