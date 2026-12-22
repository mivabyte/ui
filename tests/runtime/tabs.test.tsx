import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it, vi } from "vitest"

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../src/components/ui/tabs.js"

function AccountTabs(props: React.ComponentProps<typeof Tabs>) {
  return (
    <Tabs defaultValue="account" {...props}>
      <TabsList aria-label="Settings sections">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="billing" disabled>
          Billing
        </TabsTrigger>
      </TabsList>
      <TabsContent value="account">Account panel</TabsContent>
      <TabsContent value="password">Password panel</TabsContent>
      <TabsContent value="billing">Billing panel</TabsContent>
    </Tabs>
  )
}

describe("Tabs", () => {
  it("renders tablist with the default tab selected", () => {
    render(<AccountTabs />)
    expect(screen.getByRole("tablist")).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "Account" })).toHaveAttribute(
      "data-state",
      "active"
    )
    expect(screen.getByRole("tab", { name: "Password" })).toHaveAttribute(
      "data-state",
      "inactive"
    )
    expect(screen.getByText("Account panel")).toBeVisible()
  })

  it("switches panels on click and reports the value", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<AccountTabs onValueChange={onValueChange} />)
    await user.click(screen.getByRole("tab", { name: "Password" }))
    expect(onValueChange).toHaveBeenCalledWith("password")
    expect(screen.getByRole("tab", { name: "Password" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
    expect(screen.getByText("Password panel")).toBeVisible()
  })

  it("navigates between tabs with arrow keys", async () => {
    const user = userEvent.setup()
    render(<AccountTabs />)
    screen.getByRole("tab", { name: "Account" }).focus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "Password" })).toHaveAttribute(
      "data-state",
      "active"
    )
    expect(screen.getByText("Password panel")).toBeVisible()
  })

  it("does not activate a disabled tab", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<AccountTabs onValueChange={onValueChange} />)
    const billing = screen.getByRole("tab", { name: "Billing" })
    expect(billing).toBeDisabled()
    await user.click(billing)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(billing).toHaveAttribute("data-state", "inactive")
  })

  it("supports controlled value", () => {
    const { rerender } = render(
      <AccountTabs value="account" onValueChange={() => {}} />
    )
    rerender(<AccountTabs value="password" onValueChange={() => {}} />)
    expect(screen.getByRole("tab", { name: "Password" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
    expect(screen.getByText("Password panel")).toBeVisible()
  })

  it("keeps inactive triggers at foreground contrast", () => {
    render(
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
      </Tabs>
    )
    // Regression: inactive triggers inherited text-muted-foreground on the
    // muted list background and failed WCAG AA contrast in a browser scan.
    expect(screen.getByRole("tab", { name: "Two" })).toHaveClass(
      "data-[state=inactive]:text-foreground"
    )
  })

  it("merges custom className on list, trigger, and content", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList className="custom-list">
          <TabsTrigger value="a" className="custom-trigger">
            A
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a" className="custom-panel">
          Panel A
        </TabsContent>
      </Tabs>
    )
    expect(screen.getByRole("tablist")).toHaveClass("custom-list")
    expect(screen.getByRole("tab")).toHaveClass("custom-trigger")
    expect(screen.getByRole("tabpanel")).toHaveClass("custom-panel")
  })

  it("has no axe violations", async () => {
    const { container } = render(<AccountTabs />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
