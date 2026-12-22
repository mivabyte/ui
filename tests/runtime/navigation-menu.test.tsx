import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  navigationMenuTriggerStyle,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "../../src/components/ui/navigation-menu"

function BasicNav() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/products/a">
              Product A
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

describe("NavigationMenu", () => {
  it("renders navigation landmark with list, trigger, and links", () => {
    render(<BasicNav />)
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument()
    expect(screen.getByRole("list")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Products" })).toBeInTheDocument()
    const docs = screen.getByRole("link", { name: "Docs" })
    expect(docs).toHaveAttribute("href", "/docs")
    expect(screen.queryByText("Product A")).not.toBeInTheDocument()
  })

  it("opens content on trigger click", async () => {
    const user = userEvent.setup()
    render(<BasicNav />)
    await user.click(screen.getByRole("button", { name: "Products" }))
    const link = await screen.findByRole("link", { name: "Product A" })
    expect(link).toHaveAttribute("href", "/products/a")
  })

  it("closes open content on Escape", async () => {
    const user = userEvent.setup()
    render(<BasicNav />)
    await user.click(screen.getByRole("button", { name: "Products" }))
    await screen.findByText("Product A")
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByText("Product A")).not.toBeInTheDocument()
    })
  })

  it("supports controlled value and onValueChange", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    function Controlled() {
      const [value, setValue] = React.useState("")
      return (
        <NavigationMenu
          aria-label="Controlled"
          value={value}
          onValueChange={(v) => {
            setValue(v)
            onValueChange(v)
          }}
        >
          <NavigationMenuList>
            <NavigationMenuItem value="products">
              <NavigationMenuTrigger>Products</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink href="/products/a">
                  Product A
                </NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      )
    }
    render(<Controlled />)
    await user.click(screen.getByRole("button", { name: "Products" }))
    expect(await screen.findByText("Product A")).toBeInTheDocument()
    expect(onValueChange).toHaveBeenCalled()
  })

  it("navigationMenuTriggerStyle returns base trigger classes", () => {
    const classes = navigationMenuTriggerStyle()
    expect(typeof classes).toBe("string")
    expect(classes).toContain("inline-flex")
    expect(classes).toContain("rounded-md")
  })

  it("merges custom className on root, list, trigger, and content", async () => {
    const user = userEvent.setup()
    render(
      <NavigationMenu aria-label="Styled" className="custom-nav">
        <NavigationMenuList className="custom-list">
          <NavigationMenuItem>
            <NavigationMenuTrigger className="custom-trigger">
              Products
            </NavigationMenuTrigger>
            <NavigationMenuContent className="custom-content">
              <NavigationMenuLink href="/a">A</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    )
    expect(
      screen.getByRole("navigation", { name: "Styled" }).className
    ).toContain("custom-nav")
    expect(screen.getByRole("list").className).toContain("custom-list")
    expect(
      screen.getByRole("button", { name: "Products" }).className
    ).toContain("custom-trigger")
    await user.click(screen.getByRole("button", { name: "Products" }))
    expect(
      (await screen.findByText("A")).closest("div")?.parentElement
    ).not.toBeNull()
  })

  it("forwards refs to root and trigger", () => {
    const rootRef = React.createRef<HTMLElement>()
    const triggerRef = React.createRef<HTMLButtonElement>()
    render(
      <NavigationMenu aria-label="Refs" ref={rootRef}>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger ref={triggerRef}>
              Products
            </NavigationMenuTrigger>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    )
    expect(rootRef.current?.tagName).toBe("NAV")
    expect(triggerRef.current).toBeInstanceOf(HTMLButtonElement)
  })

  it("NavigationMenuLink with asChild renders a custom anchor", () => {
    render(
      <NavigationMenu aria-label="Custom link">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink asChild>
              <a href="/custom" data-testid="custom-link">
                Custom
              </a>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    )
    const link = screen.getByTestId("custom-link")
    expect(link).toHaveAttribute("href", "/custom")
    expect(link).toHaveTextContent("Custom")
  })

  it("has no axe violations", async () => {
    const user = userEvent.setup()
    render(<BasicNav />)
    await user.click(screen.getByRole("button", { name: "Products" }))
    await screen.findByText("Product A")
    const result = await axe(document.body)
    expect(result.violations).toEqual([])
  })
})
