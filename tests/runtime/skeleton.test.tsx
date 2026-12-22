import { render, screen } from "@testing-library/react"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import { Skeleton } from "../../src/components/ui/skeleton.js"

describe("Skeleton", () => {
  it("renders a placeholder block with pulse animation", () => {
    const { container } = render(<Skeleton data-testid="skel" />)
    const el = screen.getByTestId("skel")
    expect(el.tagName).toBe("DIV")
    expect(el).toHaveClass("animate-pulse", "rounded-md")
    expect(container.firstChild).toBe(el)
  })

  it("merges custom className with the defaults", () => {
    render(<Skeleton data-testid="skel" className="h-12 w-12 rounded-full" />)
    const el = screen.getByTestId("skel")
    expect(el).toHaveClass("animate-pulse", "h-12", "w-12", "rounded-full")
  })

  it("forwards extra props to the element", () => {
    render(<Skeleton aria-label="Loading profile" role="status" />)
    expect(
      screen.getByRole("status", { name: "Loading profile" })
    ).toBeInTheDocument()
  })

  it("renders children when provided", () => {
    render(<Skeleton>inner</Skeleton>)
    expect(screen.getByText("inner")).toBeInTheDocument()
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <div>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-24" />
      </div>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
