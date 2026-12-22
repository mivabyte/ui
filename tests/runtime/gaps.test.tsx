import * as React from "react"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "../../src/components/ui/sidebar.js"
import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltipContent,
} from "../../src/components/ui/chart"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "../../src/components/ui/context-menu"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../src/components/ui/carousel.js"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarPortal,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "../../src/components/ui/menubar"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "../../src/components/ui/navigation-menu"
import { Calendar } from "../../src/components/ui/calendar"

vi.mock("recharts", async (importOriginal) => {
  const orig = await importOriginal<typeof import("recharts")>()
  return {
    ...orig,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="responsive-mock">{children}</div>
    ),
  }
})

const emblaMocks = vi.hoisted(() => {
  const scrollPrev = vi.fn()
  const scrollNext = vi.fn()
  const on = vi.fn()
  const off = vi.fn()
  const api = {
    canScrollPrev: () => true,
    canScrollNext: () => true,
    scrollPrev,
    scrollNext,
    on,
    off,
  }
  return { scrollPrev, scrollNext, on, off, api }
})

vi.mock("embla-carousel-react", () => ({
  default: () => [() => {}, emblaMocks.api],
}))

const realMatchMedia = window.matchMedia

function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

afterEach(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: realMatchMedia,
  })
  vi.restoreAllMocks()
})

/* ---------------- Sidebar gaps ---------------- */

function GapShell(props: React.ComponentProps<typeof SidebarProvider>) {
  return (
    <SidebarProvider {...props}>
      <SidebarTrigger />
      <Sidebar>
        <SidebarHeader>Gap header</SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>Gap dashboard</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarSeparator />
          <SidebarInput aria-label="Gap search" placeholder="Search" />
        </SidebarContent>
        <SidebarFooter>Gap footer</SidebarFooter>
      </Sidebar>
      <SidebarInset>Gap main</SidebarInset>
    </SidebarProvider>
  )
}

function sidebarState(container: HTMLElement) {
  return container
    .querySelector('[data-side="left"]')
    ?.getAttribute("data-state")
}

function DirectSetButtons() {
  const { setOpen } = useSidebar()
  return (
    <div>
      <button type="button" onClick={() => setOpen(false)}>
        close-sb
      </button>
      <button type="button" onClick={() => setOpen(true)}>
        open-sb
      </button>
    </div>
  )
}

describe("Sidebar gaps", () => {
  it("controlled open notifies onOpenChange and writes the cookie", async () => {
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
    expect(sidebarState(container)).toBe("expanded")
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(document.cookie).toContain("sidebar_state=false")
    expect(sidebarState(container)).toBe("collapsed")
  })

  it("restores the persisted cookie on mount instead of defaultOpen (regression)", () => {
    document.cookie = "sidebar_state=false; path=/"
    const { container, unmount } = render(
      <SidebarProvider defaultOpen>
        <Sidebar>
          <SidebarContent>Nav</SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    expect(sidebarState(container)).toBe("collapsed")
    unmount()
    document.cookie = "sidebar_state=true; path=/"
    const second = render(
      <SidebarProvider defaultOpen={false}>
        <Sidebar>
          <SidebarContent>Nav</SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    expect(sidebarState(second.container)).toBe("expanded")
    second.unmount()
    document.cookie = "sidebar_state=; path=/; max-age=0"
  })

  it("uncontrolled setOpen with boolean values writes cookies", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <SidebarProvider>
        <DirectSetButtons />
        <Sidebar>
          <SidebarContent>Nav</SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    await user.click(screen.getByRole("button", { name: "close-sb" }))
    expect(sidebarState(container)).toBe("collapsed")
    expect(document.cookie).toContain("sidebar_state=false")
    await user.click(screen.getByRole("button", { name: "open-sb" }))
    expect(sidebarState(container)).toBe("expanded")
    expect(document.cookie).toContain("sidebar_state=true")
  })

  it("mobile trigger toggles the openMobile sheet", async () => {
    mockMatchMedia(true)
    const user = userEvent.setup()
    render(<GapShell />)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Gap header")).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
  })

  it("toggles with ctrl+b and meta+b but ignores other keys", () => {
    const { container } = render(<GapShell />)
    expect(sidebarState(container)).toBe("expanded")
    fireEvent.keyDown(window, { key: "b", ctrlKey: true })
    expect(sidebarState(container)).toBe("collapsed")
    fireEvent.keyDown(window, { key: "b", metaKey: true })
    expect(sidebarState(container)).toBe("expanded")
    fireEvent.keyDown(window, { key: "b" })
    expect(sidebarState(container)).toBe("expanded")
    fireEvent.keyDown(window, { key: "a", ctrlKey: true })
    expect(sidebarState(container)).toBe("expanded")
  })

  it("removes the keyboard listener on unmount", () => {
    const onOpenChange = vi.fn()
    function ControlledStatic() {
      const [open] = React.useState(true)
      return (
        <SidebarProvider open={open} onOpenChange={onOpenChange}>
          <Sidebar>
            <SidebarContent>Nav</SidebarContent>
          </Sidebar>
        </SidebarProvider>
      )
    }
    const { unmount } = render(<ControlledStatic />)
    unmount()
    fireEvent.keyDown(window, { key: "b", ctrlKey: true })
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("renders a static sidebar with collapsible='none'", () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar collapsible="none">
          <SidebarContent>Static nav</SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    expect(screen.getByText("Static nav")).toBeInTheDocument()
    expect(container.querySelector("[data-state]")).toBeNull()
  })

  it("supports side='right' with floating and inset variants", () => {
    const first = render(
      <SidebarProvider>
        <Sidebar side="right" variant="floating" data-testid="sb-right">
          <SidebarContent>Right nav</SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    const right = screen.getByTestId("sb-right").closest("[data-side]")
    expect(right?.getAttribute("data-side")).toBe("right")
    expect(right?.getAttribute("data-variant")).toBe("floating")
    expect(screen.getByText("Right nav")).toBeInTheDocument()
    first.unmount()
    render(
      <SidebarProvider>
        <Sidebar variant="inset" data-testid="sb-inset">
          <SidebarContent>Inset nav</SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    const inset = screen.getByTestId("sb-inset").closest("[data-variant]")
    expect(inset?.getAttribute("data-variant")).toBe("inset")
    expect(screen.getByText("Inset nav")).toBeInTheDocument()
  })

  it("toggles state when SidebarRail is clicked", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>Rail nav</SidebarContent>
          <SidebarRail />
        </Sidebar>
      </SidebarProvider>
    )
    expect(sidebarState(container)).toBe("expanded")
    await user.click(screen.getByTitle("Toggle Sidebar"))
    expect(sidebarState(container)).toBe("collapsed")
  })

  it("passes onClick through SidebarTrigger before toggling", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { container } = render(
      <SidebarProvider>
        <SidebarTrigger onClick={onClick} />
        <Sidebar>
          <SidebarContent>Nav</SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(sidebarState(container)).toBe("collapsed")
  })

  it("shows a string tooltip when collapsed", async () => {
    const user = userEvent.setup()
    render(
      <SidebarProvider defaultOpen={false}>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="String tip">
                  Inbox
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    await user.hover(screen.getByRole("button", { name: "Inbox" }))
    const tip = await screen.findByRole("tooltip")
    expect(tip).toHaveTextContent("String tip")
    expect(tip).not.toHaveAttribute("hidden")
  })

  it("keeps an object tooltip hidden when expanded", async () => {
    const user = userEvent.setup()
    render(
      <SidebarProvider defaultOpen>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip={{ children: "Object tip" }}>
                  Sent
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    await user.hover(screen.getByRole("button", { name: "Sent" }))
    const tip = await screen.findByText("Object tip", {
      selector: '[role="tooltip"]',
    })
    expect(tip).toHaveAttribute("hidden")
  })

  it("renders SidebarMenuButton asChild with variant and size", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild variant="outline" size="sm">
                  <a href="/inbox">Inbox link</a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    const link = screen.getByRole("link", { name: "Inbox link" })
    expect(link).toHaveAttribute("href", "/inbox")
    expect(link.getAttribute("data-sidebar")).toBe("menu-button")
  })

  it("supports showOnHover and asChild on SidebarMenuAction", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Mail</SidebarMenuButton>
                <SidebarMenuAction showOnHover aria-label="Hover act">
                  H
                </SidebarMenuAction>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>Other</SidebarMenuButton>
                <SidebarMenuAction asChild>
                  <a href="/act" aria-label="Slot act">
                    S
                  </a>
                </SidebarMenuAction>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    expect(
      screen.getByRole("button", { name: "Hover act" }).className
    ).toContain("md:opacity-0")
    const slot = screen.getByRole("link", { name: "Slot act" })
    expect(slot).toHaveAttribute("href", "/act")
    expect(slot.getAttribute("data-sidebar")).toBe("menu-action")
  })

  it("renders a deterministic skeleton with icon", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5)
    const { container } = render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenuSkeleton showIcon />
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    expect(
      container.querySelector('[data-sidebar="menu-skeleton-icon"]')
    ).not.toBeNull()
    const text = container.querySelector(
      '[data-sidebar="menu-skeleton-text"]'
    ) as HTMLElement
    expect(text.style.getPropertyValue("--skeleton-width")).toBe("70%")
  })

  it("renders a skeleton without icon by default", () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenuSkeleton />
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    expect(
      container.querySelector('[data-sidebar="menu-skeleton-icon"]')
    ).toBeNull()
    expect(
      container.querySelector('[data-sidebar="menu-skeleton-text"]')
    ).not.toBeNull()
  })

  it("supports sm active and asChild SidebarMenuSubButton", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenuSub>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton size="sm" isActive href="/sm">
                  Sub link
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton asChild>
                  <a href="/slot">Slot sub</a>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    const sub = screen.getByRole("link", { name: "Sub link" })
    expect(sub.getAttribute("data-size")).toBe("sm")
    expect(sub.getAttribute("data-active")).toBe("true")
    expect(
      screen
        .getByRole("link", { name: "Slot sub" })
        .getAttribute("data-sidebar")
    ).toBe("menu-sub-button")
  })

  it("renders the full group structure with slots", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>Gap header</SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Section</SidebarGroupLabel>
              <SidebarGroupLabel asChild>
                <span>Slotted label</span>
              </SidebarGroupLabel>
              <SidebarGroupAction aria-label="Add section">
                +
              </SidebarGroupAction>
              <SidebarGroupAction asChild>
                <a href="/add" aria-label="Add link">
                  +
                </a>
              </SidebarGroupAction>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton>Item one</SidebarMenuButton>
                    <SidebarMenuBadge>9</SidebarMenuBadge>
                  </SidebarMenuItem>
                </SidebarMenu>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>plain sub item</SidebarMenuSubItem>
                </SidebarMenuSub>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarSeparator />
            <SidebarInput aria-label="Gap search" />
          </SidebarContent>
          <SidebarFooter>Gap footer</SidebarFooter>
        </Sidebar>
        <SidebarInset>Gap main</SidebarInset>
      </SidebarProvider>
    )
    expect(screen.getByText("Section")).toHaveAttribute(
      "data-sidebar",
      "group-label"
    )
    expect(screen.getByText("Slotted label").tagName).toBe("SPAN")
    expect(screen.getByRole("button", { name: "Add section" })).toHaveAttribute(
      "data-sidebar",
      "group-action"
    )
    expect(screen.getByRole("link", { name: "Add link" })).toHaveAttribute(
      "data-sidebar",
      "group-action"
    )
    expect(screen.getByText("9")).toHaveAttribute("data-sidebar", "menu-badge")
    expect(screen.getByText("plain sub item")).toBeInTheDocument()
    expect(screen.getByText("Gap main").tagName).toBe("MAIN")
  })
})

/* ---------------- Chart gaps ---------------- */

const GAP_CONFIG = {
  desktop: { label: "Desktop", color: "#ff0000" },
  mobile: { label: "Mobile", color: "#00ff00" },
}

function CfgIcon() {
  return <svg data-testid="chart-cfg-icon" aria-hidden="true" />
}

const ICON_CONFIG = {
  desktop: { label: "Desktop", icon: CfgIcon },
}

function tipItem(overrides: Record<string, unknown> = {}) {
  return {
    value: 123,
    name: "desktop",
    dataKey: "desktop",
    color: "#ff0000",
    payload: { fill: "#ff0000" },
    ...overrides,
  } as never
}

describe("Chart gaps", () => {
  it("throws when ChartTooltipContent is used outside a container", () => {
    expect(() =>
      render(<ChartTooltipContent active payload={[tipItem()]} />)
    ).toThrow("useChart must be used within a <ChartContainer />")
  })

  it("throws when ChartLegendContent is used outside a container", () => {
    expect(() => render(<ChartLegendContent payload={[]} />)).toThrow(
      "useChart must be used within a <ChartContainer />"
    )
  })

  it("renders null for empty payload when active", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-empty">
        <ChartTooltipContent
          active
          label="Nope"
          payload={[]}
          className="tip-empty"
        />
      </ChartContainer>
    )
    expect(screen.queryByText("Nope")).not.toBeInTheDocument()
    expect(document.querySelector(".tip-empty")).toBeNull()
  })

  it("supports a labelFormatter", async () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-lf">
        <ChartTooltipContent
          active
          label="desktop"
          labelFormatter={(value) => <>Formatted {String(value)}</>}
          payload={[tipItem()]}
        />
      </ChartContainer>
    )
    expect(await screen.findByText("Formatted Desktop")).toBeInTheDocument()
  })

  it("renders no label when the resolved value is empty", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-novalue">
        <ChartTooltipContent
          active
          payload={[
            tipItem({
              name: "mystery",
              dataKey: "mystery",
              value: 7,
              payload: {},
            }),
          ]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("7")).toBeInTheDocument()
    expect(screen.getByText("mystery")).toBeInTheDocument()
  })

  it("nests the label for a single line indicator", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-line">
        <ChartTooltipContent
          active
          label="desktop"
          indicator="line"
          payload={[tipItem()]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("123")).toBeInTheDocument()
    expect(screen.getAllByText("Desktop").length).toBeGreaterThan(0)
  })

  it("supports the dashed indicator", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-dashed">
        <ChartTooltipContent
          active
          label="desktop"
          indicator="dashed"
          payload={[tipItem()]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("123")).toBeInTheDocument()
  })

  it("hides the indicator but keeps values", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-noind">
        <ChartTooltipContent
          active
          label="desktop"
          hideIndicator
          payload={[tipItem()]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("123")).toBeInTheDocument()
    expect(screen.getAllByText("Desktop").length).toBeGreaterThan(0)
  })

  it("supports a formatter override", async () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-fmt">
        <ChartTooltipContent
          active
          label="desktop"
          formatter={(value) => <span>Formatted value {String(value)}</span>}
          payload={[tipItem()]}
        />
      </ChartContainer>
    )
    expect(await screen.findByText("Formatted value 123")).toBeInTheDocument()
  })

  it("renders the config icon in the tooltip", () => {
    render(
      <ChartContainer config={ICON_CONFIG} id="gap-icon">
        <ChartTooltipContent active label="desktop" payload={[tipItem()]} />
      </ChartContainer>
    )
    expect(screen.getByTestId("chart-cfg-icon")).toBeInTheDocument()
    expect(screen.getByText("123")).toBeInTheDocument()
  })

  it("renders an empty shell when payload rows are type none", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-none">
        <ChartTooltipContent
          active
          label="desktop"
          className="tip-none-shell"
          payload={[tipItem({ type: "none" })]}
        />
      </ChartContainer>
    )
    expect(document.querySelector(".tip-none-shell")).not.toBeNull()
    expect(screen.queryByText("123")).not.toBeInTheDocument()
  })

  it("handles a non-object payload item without crashing", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-strange">
        <ChartTooltipContent
          active
          color="#ffffff"
          className="tip-strange"
          payload={["oops"] as never}
        />
      </ChartContainer>
    )
    expect(document.querySelector(".tip-strange")).not.toBeNull()
  })

  it("resolves config keys from the item and nested payload", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-keys">
        <ChartTooltipContent
          active
          payload={[
            tipItem({
              value: 9,
              name: "desktop",
              dataKey: "desktop",
              desktop: "mobile",
              color: "#00ff00",
              payload: {},
            }),
            tipItem({
              value: 8,
              name: "sales",
              dataKey: "sales",
              color: "#00ff00",
              payload: { sales: "mobile" },
            }),
          ]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("9")).toBeInTheDocument()
    expect(screen.getByText("8")).toBeInTheDocument()
    expect(screen.getAllByText("Mobile").length).toBeGreaterThanOrEqual(2)
  })

  it("supports top verticalAlign with a nameKey in the legend", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-legend-top">
        <ChartLegendContent
          className="legend-shell-top"
          verticalAlign="top"
          nameKey="desktop"
          payload={[
            { value: "desktop", dataKey: "desktop", color: "#ff0000" } as never,
          ]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("Desktop")).toBeInTheDocument()
    expect(document.querySelector(".legend-shell-top")?.className).toContain(
      "pb-3"
    )
  })

  it("hides the legend icon when hideIcon is set", () => {
    const { container } = render(
      <ChartContainer config={ICON_CONFIG} id="gap-legend-hide">
        <ChartLegendContent
          hideIcon
          payload={[
            { value: "desktop", dataKey: "desktop", color: "#ff0000" } as never,
          ]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("Desktop")).toBeInTheDocument()
    expect(container.querySelector("svg")).toBeNull()
  })

  it("shows the legend icon by default", () => {
    render(
      <ChartContainer config={ICON_CONFIG} id="gap-legend-icon">
        <ChartLegendContent
          payload={[
            { value: "desktop", dataKey: "desktop", color: "#ff0000" } as never,
          ]}
        />
      </ChartContainer>
    )
    expect(screen.getByTestId("chart-cfg-icon")).toBeInTheDocument()
  })

  it("renders an empty legend shell when rows are type none", () => {
    render(
      <ChartContainer config={GAP_CONFIG} id="gap-legend-none">
        <ChartLegendContent
          className="legend-none-shell"
          payload={[{ value: "x", dataKey: "x", type: "none" } as never]}
        />
      </ChartContainer>
    )
    expect(document.querySelector(".legend-none-shell")).not.toBeNull()
    expect(screen.queryByText("Desktop")).not.toBeInTheDocument()
  })

  it("emits theme-keyed CSS variables for theme configs", () => {
    const { container } = render(
      <ChartContainer
        config={{
          desktop: { label: "Desktop", theme: { light: "#fff", dark: "#000" } },
        }}
        id="gap-theme"
      >
        <div data-testid="theme-child" />
      </ChartContainer>
    )
    expect(screen.getByTestId("theme-child")).toBeInTheDocument()
    const style = container.querySelector("style")?.textContent ?? ""
    expect(style).toContain("--color-desktop")
    expect(style).toContain("#fff")
  })

  it("falls back to the plain color when the theme has no entry", () => {
    const { container } = render(
      <ChartContainer
        config={{
          desktop: { label: "Desktop", theme: {}, color: "#123456" } as never,
        }}
        id="gap-theme-fallback"
      >
        <div data-testid="theme-fallback-child" />
      </ChartContainer>
    )
    expect(screen.getByTestId("theme-fallback-child")).toBeInTheDocument()
    const style = container.querySelector("style")?.textContent ?? ""
    expect(style).toContain("--color-desktop")
    expect(style).toContain("#123456")
  })

  it("falls back to the 'value' key for legend items without dataKey", () => {
    const { container } = render(
      <ChartContainer config={GAP_CONFIG} id="gap-legend-nokey">
        <ChartLegendContent
          className="legend-nokey-shell"
          payload={[{ value: "Anon", type: "line", color: "#123456" } as never]}
        />
      </ChartContainer>
    )
    const shell = document.querySelector(".legend-nokey-shell")
    expect(shell).not.toBeNull()
    const dot = shell?.querySelector("div.h-2") as HTMLElement | null
    expect(dot?.style.backgroundColor).toBe("rgb(18, 52, 86)")
    expect(container.querySelector(".legend-nokey-shell")).not.toBeNull()
  })
})

/* ---------------- Context menu gaps ---------------- */

async function openCtxMenu() {
  fireEvent.contextMenu(screen.getByTestId("ctx-trigger"))
  await screen.findByRole("menu")
}

describe("ContextMenu gaps", () => {
  it("opens a submenu from an inset SubTrigger and selects an item", async () => {
    const user = userEvent.setup()
    const onSelectSub = vi.fn()
    render(
      <ContextMenu>
        <ContextMenuTrigger data-testid="ctx-trigger">
          Right click me
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuSub>
            <ContextMenuSubTrigger inset>More actions</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem onSelect={() => onSelectSub("sub")}>
                Sub action
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    )
    await openCtxMenu()
    const subTrigger = screen.getByRole("menuitem", { name: "More actions" })
    expect(subTrigger.className).toContain("pl-8")
    await user.hover(subTrigger)
    const subItem = await screen.findByRole("menuitem", {
      name: "Sub action",
    })
    expect(subItem).toBeInTheDocument()
    fireEvent.click(subItem)
    expect(onSelectSub).toHaveBeenCalledWith("sub")
  })

  it("applies inset spacing to items and labels", async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger data-testid="ctx-trigger">Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuLabel inset data-testid="ctx-label">
            Inset section
          </ContextMenuLabel>
          <ContextMenuItem inset data-testid="ctx-item">
            Inset action
          </ContextMenuItem>
          <ContextMenuSeparator />
        </ContextMenuContent>
      </ContextMenu>
    )
    await openCtxMenu()
    expect(screen.getByTestId("ctx-label").className).toContain("pl-8")
    expect(screen.getByTestId("ctx-item").className).toContain("pl-8")
    expect(
      screen.getByRole("menuitem", { name: "Inset action" })
    ).toBeInTheDocument()
  })

  it("toggles a checkbox item", async () => {
    const user = userEvent.setup()
    function WithCheck() {
      const [checked, setChecked] = React.useState(false)
      return (
        <ContextMenu>
          <ContextMenuTrigger data-testid="ctx-trigger">
            Area
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuCheckboxItem
              checked={checked}
              onCheckedChange={(v) => setChecked(v === true)}
            >
              Show gridlines
            </ContextMenuCheckboxItem>
          </ContextMenuContent>
        </ContextMenu>
      )
    }
    render(<WithCheck />)
    await openCtxMenu()
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Show gridlines" })
    ).toHaveAttribute("data-state", "unchecked")
    await user.click(
      screen.getByRole("menuitemcheckbox", { name: "Show gridlines" })
    )
    await openCtxMenu()
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Show gridlines" })
    ).toHaveAttribute("data-state", "checked")
  })

  it("selects a radio item in a group", async () => {
    const user = userEvent.setup()
    function WithRadio() {
      const [value, setValue] = React.useState("small")
      return (
        <ContextMenu>
          <ContextMenuTrigger data-testid="ctx-trigger">
            Area
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuRadioGroup value={value} onValueChange={setValue}>
              <ContextMenuRadioItem value="small">Small</ContextMenuRadioItem>
              <ContextMenuRadioItem value="large">Large</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuContent>
        </ContextMenu>
      )
    }
    render(<WithRadio />)
    await openCtxMenu()
    await user.click(screen.getByRole("menuitemradio", { name: "Large" }))
    await openCtxMenu()
    expect(
      screen.getByRole("menuitemradio", { name: "Large" })
    ).toHaveAttribute("data-state", "checked")
  })
})

/* ---------------- Carousel gaps ---------------- */

function MockSlides({
  setApi,
}: {
  setApi?: React.ComponentProps<typeof Carousel>["setApi"]
}) {
  return (
    <Carousel setApi={setApi}>
      <CarouselContent>
        <CarouselItem>Gap slide A</CarouselItem>
        <CarouselItem>Gap slide B</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}

describe("Carousel gaps", () => {
  it("forwards the api through setApi and subscribes to events", async () => {
    const setApi = vi.fn()
    render(<MockSlides setApi={setApi} />)
    await waitFor(() => {
      expect(setApi).toHaveBeenCalled()
    })
    expect(setApi).toHaveBeenCalledWith(emblaMocks.api)
    expect(emblaMocks.on).toHaveBeenCalledWith("select", expect.any(Function))
    expect(emblaMocks.on).toHaveBeenCalledWith("reInit", expect.any(Function))
  })

  it("enables nav buttons when the api can scroll", () => {
    render(<MockSlides />)
    expect(screen.getByRole("button", { name: "Previous slide" })).toBeEnabled()
    expect(screen.getByRole("button", { name: "Next slide" })).toBeEnabled()
    expect(screen.getByText("Gap slide A")).toBeInTheDocument()
  })

  it("drives scrolling from ArrowLeft and ArrowRight keys", () => {
    emblaMocks.scrollPrev.mockClear()
    emblaMocks.scrollNext.mockClear()
    render(<MockSlides />)
    const region = screen.getByRole("region")
    fireEvent.keyDown(region, { key: "ArrowRight" })
    expect(emblaMocks.scrollNext).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(region, { key: "ArrowLeft" })
    expect(emblaMocks.scrollPrev).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(region, { key: "Enter" })
    expect(emblaMocks.scrollNext).toHaveBeenCalledTimes(1)
    expect(emblaMocks.scrollPrev).toHaveBeenCalledTimes(1)
    expect(screen.getAllByRole("group")).toHaveLength(2)
  })

  it("clicks on nav buttons scroll the carousel", async () => {
    const user = userEvent.setup()
    emblaMocks.scrollPrev.mockClear()
    emblaMocks.scrollNext.mockClear()
    render(<MockSlides />)
    await user.click(screen.getByRole("button", { name: "Next slide" }))
    expect(emblaMocks.scrollNext).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole("button", { name: "Previous slide" }))
    expect(emblaMocks.scrollPrev).toHaveBeenCalledTimes(1)
  })
})

/* ---------------- Menubar gaps ---------------- */

describe("Menubar gaps", () => {
  it("renders a portal and selects a submenu item", async () => {
    const user = userEvent.setup()
    const onSelectEmail = vi.fn()
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarPortal>
            <span data-testid="menubar-portal-node">portal works</span>
          </MenubarPortal>
          <MenubarContent>
            <MenubarSub>
              <MenubarSubTrigger inset>Share more</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem onSelect={() => onSelectEmail("email")}>
                  Email link
                </MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    )
    expect(screen.queryByTestId("menubar-portal-node")).not.toBeInTheDocument()
    await user.click(screen.getByRole("menuitem", { name: "File" }))
    expect(await screen.findByTestId("menubar-portal-node")).toHaveTextContent(
      "portal works"
    )
    await screen.findByRole("menu")
    expect(
      screen.getByRole("menuitem", { name: "Share more" }).className
    ).toContain("pl-8")
    await user.hover(screen.getByRole("menuitem", { name: "Share more" }))
    const emailItem = await screen.findByRole("menuitem", {
      name: "Email link",
    })
    fireEvent.click(emailItem)
    expect(onSelectEmail).toHaveBeenCalledWith("email")
  })
})

/* ---------------- Navigation menu gaps ---------------- */

describe("NavigationMenu gaps", () => {
  it("shows the indicator when a menu item opens", async () => {
    const RealResizeObserver = globalThis.ResizeObserver
    class ImmediateResizeObserver {
      private callback: ResizeObserverCallback
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback
      }
      observe() {
        this.callback([], this as unknown as ResizeObserver)
      }
      unobserve() {}
      disconnect() {}
    }
    globalThis.ResizeObserver =
      ImmediateResizeObserver as unknown as typeof ResizeObserver
    try {
      const user = userEvent.setup()
      render(
        <NavigationMenu aria-label="Gap nav">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Products</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink href="/products/a">
                  Product A
                </NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
          <NavigationMenuIndicator data-testid="nav-indicator" />
        </NavigationMenu>
      )
      await user.click(screen.getByRole("button", { name: "Products" }))
      expect(
        await screen.findByRole("link", { name: "Product A" })
      ).toBeInTheDocument()
      const indicator = await screen.findByTestId("nav-indicator")
      expect(indicator).toBeInTheDocument()
      expect(indicator.getAttribute("data-state")).toBe("visible")
    } finally {
      globalThis.ResizeObserver = RealResizeObserver
    }
  })
})

/* ---------------- Calendar gaps ---------------- */

const JAN_2026 = new Date(2026, 0, 15)

describe("Calendar gaps", () => {
  it("navigates months with dropdown caption layout", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Calendar defaultMonth={JAN_2026} captionLayout="dropdown" />
    )
    const selects = Array.from(container.querySelectorAll("select"))
    expect(selects.length).toBeGreaterThan(0)
    const monthSelect = selects.find((s) => s.options.length === 12) as
      HTMLSelectElement | undefined
    expect(monthSelect).toBeDefined()
    expect(monthSelect?.value).toBe("0")
    const nextBtn = container.querySelector(
      "button.rdp-button_next"
    ) as HTMLButtonElement
    expect(nextBtn).not.toBeNull()
    await user.click(nextBtn)
    expect(monthSelect?.value).toBe("1")
  })

  it("renders week numbers only when showWeekNumber is set", () => {
    const first = render(<Calendar defaultMonth={JAN_2026} showWeekNumber />)
    expect(
      first.container.querySelectorAll("td > div.flex").length
    ).toBeGreaterThan(0)
    first.unmount()
    const second = render(<Calendar defaultMonth={JAN_2026} />)
    expect(second.container.querySelectorAll("td > div.flex").length).toBe(0)
  })
})
