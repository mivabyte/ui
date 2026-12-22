import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { axe } from "vitest-axe"

import { DirectionProvider } from "../../src/components/ui/direction"
import { useDirection } from "../../src/hooks/use-direction"

function Consumer({ testId = "dir-consumer" }: { testId?: string }) {
  const dir = useDirection()
  return <div data-testid={testId}>{dir}</div>
}

describe("DirectionProvider and useDirection", () => {
  it("provides and propagates reading direction", async () => {
    const { container, rerender } = render(
      <DirectionProvider dir="ltr">
        <Consumer />
      </DirectionProvider>
    )

    expect(screen.getByTestId("dir-consumer")).toHaveTextContent("ltr")

    rerender(
      <DirectionProvider dir="rtl">
        <Consumer />
      </DirectionProvider>
    )

    expect(screen.getByTestId("dir-consumer")).toHaveTextContent("rtl")

    const result = await axe(container)
    expect(result.violations).toEqual([])
  })

  it("handles nested direction providers correctly", () => {
    render(
      <DirectionProvider dir="ltr">
        <div data-testid="outer">
          <Consumer testId="dir-outer" />
          <DirectionProvider dir="rtl">
            <div data-testid="inner">
              <Consumer testId="dir-inner" />
            </div>
          </DirectionProvider>
        </div>
      </DirectionProvider>
    )

    expect(screen.getByTestId("dir-outer")).toHaveTextContent("ltr")
    expect(screen.getByTestId("dir-inner")).toHaveTextContent("rtl")
  })

  it("defaults to ltr when no provider is present", () => {
    render(<Consumer />)
    expect(screen.getByTestId("dir-consumer")).toHaveTextContent("ltr")
  })

  it("passes through multiple children and fragments", () => {
    render(
      <DirectionProvider dir="rtl">
        <>
          <Consumer testId="dir-a" />
          <Consumer testId="dir-b" />
        </>
      </DirectionProvider>
    )
    expect(screen.getByTestId("dir-a")).toHaveTextContent("rtl")
    expect(screen.getByTestId("dir-b")).toHaveTextContent("rtl")
  })

  it("updates every consumer when the provider value flips back and forth", () => {
    const { rerender } = render(
      <DirectionProvider dir="ltr">
        <Consumer testId="dir-a" />
        <Consumer testId="dir-b" />
      </DirectionProvider>
    )
    expect(screen.getByTestId("dir-a")).toHaveTextContent("ltr")
    expect(screen.getByTestId("dir-b")).toHaveTextContent("ltr")

    rerender(
      <DirectionProvider dir="rtl">
        <Consumer testId="dir-a" />
        <Consumer testId="dir-b" />
      </DirectionProvider>
    )
    expect(screen.getByTestId("dir-a")).toHaveTextContent("rtl")
    expect(screen.getByTestId("dir-b")).toHaveTextContent("rtl")

    rerender(
      <DirectionProvider dir="ltr">
        <Consumer testId="dir-a" />
        <Consumer testId="dir-b" />
      </DirectionProvider>
    )
    expect(screen.getByTestId("dir-a")).toHaveTextContent("ltr")
    expect(screen.getByTestId("dir-b")).toHaveTextContent("ltr")
  })

  it("renders provider children without adding wrapper DOM", () => {
    const { container } = render(
      <DirectionProvider dir="rtl">
        <span data-testid="plain-child">hello</span>
      </DirectionProvider>
    )
    expect(screen.getByTestId("plain-child")).toHaveTextContent("hello")
    expect(container.firstElementChild?.tagName).toBe("SPAN")
  })
})
