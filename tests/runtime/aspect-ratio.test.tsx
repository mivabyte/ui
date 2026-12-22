import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AspectRatio } from "../../src/components/ui/aspect-ratio"

describe("AspectRatio", () => {
  it("renders children inside the ratio box", () => {
    render(
      <AspectRatio data-testid="ratio">
        <img alt="pic" src="x.png" />
      </AspectRatio>
    )
    const box = screen.getByTestId("ratio")
    expect(box).toBeInTheDocument()
    expect(screen.getByAltText("pic")).toBeInTheDocument()
  })

  it("defaults to a 16/9 ratio mapping to paddingTop", () => {
    render(<AspectRatio data-testid="ratio" />)
    const box = screen.getByTestId("ratio")
    // Source formula: paddingTop = ratio * 100%
    expect(box.style.paddingTop).toBe(`${(16 / 9) * 100}%`)
  })

  it("applies a custom ratio to paddingTop", () => {
    render(<AspectRatio ratio={1} data-testid="square" />)
    expect(screen.getByTestId("square").style.paddingTop).toBe("100%")
  })

  it("handles a 4/3 ratio", () => {
    render(<AspectRatio ratio={4 / 3} data-testid="std" />)
    expect(screen.getByTestId("std").style.paddingTop).toBe(`${(4 / 3) * 100}%`)
  })

  it("handles a zero ratio without crashing", () => {
    render(<AspectRatio ratio={0} data-testid="zero" />)
    expect(screen.getByTestId("zero").style.paddingTop).toBe("0%")
  })

  it("keeps base layout classes and appends custom className", () => {
    render(<AspectRatio className="my-ratio" data-testid="ratio" />)
    const box = screen.getByTestId("ratio")
    expect(box).toHaveClass("relative")
    expect(box).toHaveClass("w-full")
    expect(box).toHaveClass("overflow-hidden")
    expect(box).toHaveClass("my-ratio")
  })

  it("spreads extra HTML attributes", () => {
    render(<AspectRatio data-testid="ratio" aria-label="video frame" />)
    expect(screen.getByTestId("ratio")).toHaveAttribute(
      "aria-label",
      "video frame"
    )
  })
})
