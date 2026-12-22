import * as React from "react"
import { renderToString } from "react-dom/server"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "../../src/components/ui/sidebar.js"

const realMatchMedia = window.matchMedia

afterEach(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: realMatchMedia,
  })
})

function DesktopShell(props: React.ComponentProps<typeof SidebarProvider>) {
  return (
    <SidebarProvider {...props}>
      <SidebarTrigger />
      <Sidebar>
        <SidebarHeader>Header</SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>Dashboard</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarSeparator />
          <SidebarInput aria-label="Search sidebar" placeholder="Search" />
        </SidebarContent>
        <SidebarFooter>Footer</SidebarFooter>
      </Sidebar>
      <SidebarInset>Main content</SidebarInset>
    </SidebarProvider>
  )
}

function stateOf(container: HTMLElement) {
  const shell = container.querySelector('[data-side="left"]')
  return shell?.getAttribute("data-state")
}

describe("Sidebar", () => {
  it("renders expanded on desktop with structural regions", () => {
    const { container } = render(<DesktopShell />)
    expect(stateOf(container)).toBe("expanded")
    expect(screen.getByText("Header")).toHaveAttribute("data-sidebar", "header")
    expect(screen.getByText("Footer")).toHaveAttribute("data-sidebar", "footer")
    expect(
      screen.getByRole("button", { name: "Dashboard" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("textbox", { name: "Search sidebar" })
    ).toBeInTheDocument()
    expect(screen.getByText("Main content").tagName).toBe("MAIN")
  })

  it("starts collapsed with defaultOpen={false}", () => {
    const { container } = render(<DesktopShell defaultOpen={false} />)
    expect(stateOf(container)).toBe("collapsed")
  })

  it("initializes state from cookie when match is true", () => {
    document.cookie = "sidebar_state=true; path=/"
    const { container, unmount } = render(<DesktopShell defaultOpen={false} />)
    expect(stateOf(container)).toBe("expanded")
    unmount()
    document.cookie = "sidebar_state=; path=/; max-age=0"
  })

  it("initializes state from cookie when match is false", () => {
    document.cookie = "sidebar_state=false; path=/"
    const { container, unmount } = render(<DesktopShell defaultOpen={true} />)
    expect(stateOf(container)).toBe("collapsed")
    unmount()
    document.cookie = "sidebar_state=; path=/; max-age=0"
  })

  it("falls back to defaultOpen when cookie does not match sidebar_state", () => {
    document.cookie = "other_cookie=xyz; path=/"
    const { container, unmount } = render(<DesktopShell defaultOpen={false} />)
    expect(stateOf(container)).toBe("collapsed")
    unmount()
    document.cookie = "other_cookie=; path=/; max-age=0"
  })

  it("falls back to defaultOpen when document is undefined (SSR)", () => {
    const originalDocument = globalThis.document
    try {
      // @ts-expect-error simulating SSR environment
      delete globalThis.document
      const htmlCollapsed = renderToString(
        <SidebarProvider defaultOpen={false}>
          <Sidebar>
            <SidebarContent>SSR Collapsed</SidebarContent>
          </Sidebar>
        </SidebarProvider>
      )
      expect(htmlCollapsed).toContain("SSR Collapsed")
      expect(htmlCollapsed).toContain('data-state="collapsed"')

      const htmlExpanded = renderToString(
        <SidebarProvider defaultOpen={true}>
          <Sidebar>
            <SidebarContent>SSR Expanded</SidebarContent>
          </Sidebar>
        </SidebarProvider>
      )
      expect(htmlExpanded).toContain("SSR Expanded")
      expect(htmlExpanded).toContain('data-state="expanded"')
    } finally {
      globalThis.document = originalDocument
    }
  })

  it("toggles state when the trigger is clicked", async () => {
    const user = userEvent.setup()
    const { container } = render(<DesktopShell />)
    expect(stateOf(container)).toBe("expanded")
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
    expect(stateOf(container)).toBe("collapsed")
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
    expect(stateOf(container)).toBe("expanded")
  })

  it("notifies controlled consumers through onOpenChange", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    function Controlled() {
      const [open, setOpen] = React.useState(true)
      return (
        <SidebarProvider
          open={open}
          onOpenChange={(v) => {
            onOpenChange(v)
            setOpen(v)
          }}
        >
          <SidebarTrigger />
          <Sidebar>
            <SidebarContent>Nav</SidebarContent>
          </Sidebar>
        </SidebarProvider>
      )
    }
    const { container } = render(<Controlled />)
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(stateOf(container)).toBe("collapsed")
  })

  it("toggles with the ctrl+b keyboard shortcut", () => {
    const { container } = render(<DesktopShell />)
    expect(stateOf(container)).toBe("expanded")
    fireEvent.keyDown(window, { key: "b", ctrlKey: true })
    expect(stateOf(container)).toBe("collapsed")
  })

  it("throws when useSidebar is used outside a provider", () => {
    function Rogue() {
      useSidebar()
      return null
    }
    expect(() => render(<Rogue />)).toThrow(
      "useSidebar must be used within a SidebarProvider."
    )
  })

  it("opens a mobile sheet from the trigger", async () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: vi.fn(() => ({
        matches: true,
        media: "(max-width: 767px)",
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    })
    const user = userEvent.setup()
    render(<DesktopShell />)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Header")).toBeInTheDocument()
  })

  it("has no axe violations on desktop", async () => {
    const { container } = render(<DesktopShell />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
