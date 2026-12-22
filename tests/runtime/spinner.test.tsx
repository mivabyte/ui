import { render, screen } from "@testing-library/react"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import { Spinner } from "../../src/components/ui/spinner.js"

describe("Spinner", () => {
  it("announces loading status", () => {
    render(<Spinner />)
    const status = screen.getByRole("status", { name: "Loading" })
    expect(status).toBeInTheDocument()
    expect(status.tagName).toBe("svg")
  })

  it("spins by default with the standard size", () => {
    render(<Spinner data-testid="spin" />)
    expect(screen.getByTestId("spin")).toHaveClass("animate-spin", "size-4")
  })

  it("merges custom className", () => {
    render(<Spinner data-testid="spin" className="size-8 text-red-500" />)
    const el = screen.getByTestId("spin")
    expect(el).toHaveClass("animate-spin", "size-8", "text-red-500")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <p>
        Saving <Spinner />
      </p>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
