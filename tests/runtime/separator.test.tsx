import { render, screen } from "@testing-library/react"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import { Separator } from "../../src/components/ui/separator.js"

describe("Separator", () => {
  it("renders a horizontal separator by default", () => {
    const { container } = render(<Separator />)
    const el = container.firstChild as HTMLElement
    expect(el).toHaveAttribute("data-orientation", "horizontal")
    expect(el).toHaveClass("h-[1px]", "w-full", "bg-border")
  })

  it("is decorative by default and exposes no separator role", () => {
    render(<Separator />)
    expect(screen.queryByRole("separator")).not.toBeInTheDocument()
  })

  it("renders a vertical separator with swapped dimensions", () => {
    const { container } = render(<Separator orientation="vertical" />)
    const el = container.firstChild as HTMLElement
    expect(el).toHaveAttribute("data-orientation", "vertical")
    expect(el).toHaveClass("h-full", "w-[1px]")
  })

  it("exposes a separator role when not decorative", () => {
    // NOTE: Radix only sets aria-orientation for vertical separators;
    // horizontal is the implicit default and omits the attribute.
    render(<Separator decorative={false} aria-label="Section divider" />)
    const el = screen.getByRole("separator", { name: "Section divider" })
    expect(el).toHaveAttribute("data-orientation", "horizontal")
    expect(el).not.toHaveAttribute("aria-orientation")
  })

  it("sets aria-orientation on vertical non-decorative separators", () => {
    render(
      <Separator
        decorative={false}
        orientation="vertical"
        aria-label="Column divider"
      />
    )
    expect(
      screen.getByRole("separator", { name: "Column divider" })
    ).toHaveAttribute("aria-orientation", "vertical")
  })

  it("merges custom className", () => {
    const { container } = render(<Separator className="custom-sep" />)
    expect(container.firstChild as HTMLElement).toHaveClass("custom-sep")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <div>
        <p>Above</p>
        <Separator decorative={false} />
        <Separator orientation="vertical" decorative={false} />
        <p>Below</p>
      </div>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
