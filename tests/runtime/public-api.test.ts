import { describe, expect, it } from "vitest"

import * as api from "../../src/index.js"
import { cn } from "../../src/lib/utils.js"
import { useIsMobile } from "../../src/hooks/use-mobile.js"

const exported = api as Record<string, unknown>

function expectDefined(name: string) {
  expect(
    exported[name],
    `expected export "${name}" to be defined`
  ).toBeDefined()
}

describe("public API surface", () => {
  it("exposes core primitives and their variant helpers", () => {
    for (const name of [
      "Button",
      "buttonVariants",
      "Badge",
      "badgeVariants",
      "Toggle",
      "toggleVariants",
      "NavigationMenuTrigger",
      "navigationMenuTriggerStyle",
    ]) {
      expectDefined(name)
    }
  })

  it("exposes the cn utility and hooks from their canonical modules", () => {
    expect(cn).toBeDefined()
    expect(typeof cn).toBe("function")
    expect(useIsMobile).toBeDefined()
    expect(typeof useIsMobile).toBe("function")
  })

  it("exposes direction primitives", () => {
    expectDefined("DirectionProvider")
    expectDefined("useDirection")
  })

  it("exposes toast primitives", () => {
    expectDefined("Toast")
    expectDefined("toast")
    expect(typeof exported["toast"]).toBe("function")
  })

  it("exposes chart primitives", () => {
    for (const name of [
      "ChartContainer",
      "ChartLegend",
      "ChartLegendContent",
      "ChartStyle",
      "ChartTooltip",
      "ChartTooltipContent",
      "THEMES",
    ]) {
      expectDefined(name)
    }
  })

  it("exposes sidebar primitives", () => {
    for (const name of [
      "Sidebar",
      "SidebarContent",
      "SidebarFooter",
      "SidebarGroup",
      "SidebarGroupAction",
      "SidebarGroupContent",
      "SidebarGroupLabel",
      "SidebarHeader",
      "SidebarInput",
      "SidebarInset",
      "SidebarMenu",
      "SidebarMenuAction",
      "SidebarMenuBadge",
      "SidebarMenuButton",
      "SidebarMenuItem",
      "SidebarMenuSkeleton",
      "SidebarMenuSub",
      "SidebarMenuSubButton",
      "SidebarMenuSubItem",
      "SidebarProvider",
      "SidebarRail",
      "SidebarSeparator",
      "SidebarTrigger",
      "useSidebar",
    ]) {
      expectDefined(name)
    }
  })

  it("exposes data table primitives", () => {
    expectDefined("DataTable")
  })

  it("exposes field primitives", () => {
    for (const name of [
      "Field",
      "FieldContent",
      "FieldDescription",
      "FieldError",
      "FieldGroup",
      "FieldLabel",
      "FieldLegend",
      "FieldSeparator",
      "FieldSet",
      "FieldTitle",
    ]) {
      expectDefined(name)
    }
  })

  it("exposes carousel primitives", () => {
    for (const name of [
      "Carousel",
      "CarouselContent",
      "CarouselItem",
      "CarouselNext",
      "CarouselPrevious",
    ]) {
      expectDefined(name)
    }
  })

  it("exposes every assigned-area component", () => {
    for (const name of [
      "Pagination",
      "PaginationContent",
      "PaginationLink",
      "PaginationPrevious",
      "PaginationNext",
      "PaginationEllipsis",
      "Popover",
      "PopoverTrigger",
      "PopoverContent",
      "Progress",
      "Questionnaire",
      "RadioGroup",
      "RadioGroupItem",
      "ResizablePanelGroup",
      "ResizablePanel",
      "ResizableHandle",
      "ScrollArea",
      "ScrollBar",
      "Select",
      "SelectTrigger",
      "SelectContent",
      "SelectItem",
      "SelectValue",
      "Separator",
      "Sheet",
      "SheetContent",
      "SheetTrigger",
      "SheetTitle",
      "Skeleton",
      "Slider",
      "Spinner",
      "Switch",
      "Table",
      "TableBody",
      "TableCell",
      "TableHead",
      "TableHeader",
      "TableRow",
      "Tabs",
      "TabsList",
      "TabsTrigger",
      "TabsContent",
      "Textarea",
      "Tooltip",
      "TooltipTrigger",
      "TooltipContent",
      "TooltipProvider",
      "Typography",
    ]) {
      expectDefined(name)
    }
  })

  it("contains no mivama-branded export names", () => {
    const branded = Object.keys(exported).filter((name) => /mivama/i.test(name))
    expect(branded).toEqual([])
  })

  it("defines every exported binding (none undefined)", () => {
    for (const [name, value] of Object.entries(exported)) {
      expect(value, `export "${name}" is undefined`).toBeDefined()
    }
  })
})
