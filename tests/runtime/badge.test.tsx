import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Badge, badgeVariants } from "../../src/components/ui/badge"

describe("Badge", () => {
  it("renders children text by default", () => {
    render(<Badge>New</Badge>)
    expect(screen.getByText("New")).toBeInTheDocument()
  })

  it("renders as a div element", () => {
    render(<Badge>Hi</Badge>)
    expect(screen.getByText("Hi").tagName).toBe("DIV")
  })

  it("applies default variant classes when no variant given", () => {
    render(<Badge>Default</Badge>)
    const el = screen.getByText("Default")
    expect(el.className).toContain("bg-primary")
    expect(el.className).toContain("text-primary-foreground")
  })

  it("applies secondary variant classes", () => {
    render(<Badge variant="secondary">Sec</Badge>)
    const el = screen.getByText("Sec")
    expect(el.className).toContain("bg-secondary")
    expect(el.className).toContain("text-secondary-foreground")
  })

  it("applies destructive variant classes", () => {
    render(<Badge variant="destructive">Del</Badge>)
    const el = screen.getByText("Del")
    expect(el.className).toContain("bg-destructive")
  })

  it("applies outline variant classes", () => {
    render(<Badge variant="outline">Out</Badge>)
    const el = screen.getByText("Out")
    expect(el.className).toContain("text-foreground")
  })

  it("merges custom className on the div that receives it", () => {
    render(<Badge className="my-badge">Custom</Badge>)
    const el = screen.getByText("Custom")
    expect(el.className).toContain("my-badge")
    expect(el.className).toContain("inline-flex")
  })

  it("badgeVariants helper returns base classes", () => {
    const cls = badgeVariants({ variant: "secondary" })
    expect(cls).toContain("bg-secondary")
    expect(cls).toContain("inline-flex")
  })

  it("forwards extra HTML attributes to the div", () => {
    render(
      <Badge data-testid="badge-el" title="tip">
        Attrs
      </Badge>
    )
    const el = screen.getByTestId("badge-el")
    expect(el).toHaveAttribute("title", "tip")
    expect(el).toHaveTextContent("Attrs")
  })

  it("renders empty children without crashing", () => {
    const { container } = render(<Badge data-testid="empty-badge" />)
    expect(screen.getByTestId("empty-badge")).toBeInTheDocument()
    expect(container.textContent).toBe("")
  })

  it("keeps base rounded-md border classes with custom class", () => {
    render(<Badge className="extra">Base</Badge>)
    const el = screen.getByText("Base")
    expect(el.className).toContain("rounded-md")
    expect(el.className).toContain("extra")
  })
})
