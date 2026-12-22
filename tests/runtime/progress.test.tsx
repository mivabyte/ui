import { render, screen } from "@testing-library/react"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import { Progress } from "../../src/components/ui/progress.js"

describe("Progress", () => {
  // Regression: `value` must reach ProgressPrimitive.Root so Radix reports
  // a determinate state with aria-valuenow (previously destructured away).
  it("renders a determinate progressbar with the given value", () => {
    render(<Progress value={40} aria-label="Upload progress" />)
    const bar = screen.getByRole("progressbar")
    expect(bar).toHaveAttribute("aria-valuemin", "0")
    expect(bar).toHaveAttribute("aria-valuemax", "100")
    expect(bar).toHaveAttribute("aria-valuenow", "40")
    expect(bar).toHaveAttribute("data-state", "loading")
    expect(bar).toHaveAttribute("data-value", "40")
  })

  it("positions the indicator from the value", () => {
    const { container } = render(
      <Progress value={25} aria-label="Upload progress" />
    )
    const indicator = container.querySelector(
      '[role="progressbar"] > div'
    ) as HTMLElement
    expect(indicator.style.transform).toContain("translateX(-75%)")
  })

  it("positions the indicator at full width at max value", () => {
    const { container } = render(
      <Progress value={100} aria-label="Upload progress" />
    )
    const indicator = container.querySelector(
      '[role="progressbar"] > div'
    ) as HTMLElement
    expect(indicator.style.transform).toContain("translateX(-0%)")
  })

  it("reports indeterminate state only when value is absent", () => {
    render(<Progress aria-label="Upload progress" />)
    const bar = screen.getByRole("progressbar")
    expect(bar).toHaveAttribute("data-state", "indeterminate")
    expect(bar).not.toHaveAttribute("aria-valuenow")
  })

  it("honours a custom max", () => {
    render(<Progress value={25} max={50} aria-label="Upload progress" />)
    const bar = screen.getByRole("progressbar")
    expect(bar).toHaveAttribute("aria-valuemax", "50")
    expect(bar).toHaveAttribute("data-max", "50")
  })

  it("merges custom className on the root", () => {
    render(
      <Progress
        value={10}
        aria-label="Upload progress"
        className="custom-bar"
      />
    )
    expect(screen.getByRole("progressbar")).toHaveClass("custom-bar")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <Progress value={60} aria-label="Upload progress" />
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
