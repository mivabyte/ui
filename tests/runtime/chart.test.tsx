import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import {
  ChartContainer,
  ChartLegendContent,
  ChartStyle,
  ChartTooltipContent,
  THEMES,
} from "../../src/components/ui/chart"

vi.mock("recharts", async (importOriginal) => {
  const orig = await importOriginal<typeof import("recharts")>()
  return {
    ...orig,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="responsive-mock">{children}</div>
    ),
  }
})

const CONFIG = {
  desktop: { label: "Desktop", color: "#ff0000" },
  mobile: { label: "Mobile", color: "#00ff00" },
}

describe("Chart", () => {
  it("exports THEMES with light and dark", () => {
    expect(THEMES).toEqual({ light: "", dark: ".dark" })
  })

  it("renders container with data-chart id", () => {
    const { container } = render(
      <ChartContainer config={CONFIG} id="sales">
        <div>chart body</div>
      </ChartContainer>
    )
    expect(container.querySelector('[data-chart="chart-sales"]')).not.toBeNull()
    expect(screen.getByText("chart body")).toBeInTheDocument()
  })

  it("generates unique chart id when none given", () => {
    const { container } = render(
      <ChartContainer config={CONFIG}>
        <div>x</div>
      </ChartContainer>
    )
    const el = container.querySelector("[data-chart]")
    expect(el?.getAttribute("data-chart")).toMatch(/^chart-/)
  })

  it("merges custom className on container", () => {
    const { container } = render(
      <ChartContainer config={CONFIG} className="chart-extra">
        <div>x</div>
      </ChartContainer>
    )
    expect(container.querySelector(".chart-extra")).not.toBeNull()
  })

  it("renders style tag with config colors", () => {
    const { container } = render(
      <ChartContainer config={CONFIG} id="colors">
        <div>x</div>
      </ChartContainer>
    )
    const style = container.querySelector("style")
    expect(style).not.toBeNull()
    expect(style?.textContent).toContain("--color-desktop: #ff0000")
    expect(style?.textContent).toContain("--color-mobile: #00ff00")
  })

  it("renders theme colors per theme", () => {
    const { container } = render(
      <ChartContainer
        id="themed"
        config={{ v: { label: "V", theme: { light: "#111", dark: "#222" } } }}
      >
        <div>x</div>
      </ChartContainer>
    )
    const style = container.querySelector("style")
    expect(style?.textContent).toContain("#111")
    expect(style?.textContent).toContain("#222")
  })

  it("ChartStyle returns null when no colors", () => {
    const { container } = render(
      <ChartStyle id="empty" config={{ v: { label: "V" } }} />
    )
    expect(container.innerHTML).toBe("")
  })

  it("ChartStyle renders style for color config", () => {
    render(<ChartStyle id="s1" config={CONFIG} />)
    const style = document.querySelector("style")
    expect(style).not.toBeNull()
  })

  it("ChartStyle handles missing theme color returning null", () => {
    const { container } = render(
      <ChartStyle
        id="partial"
        config={{
          v: { label: "V", theme: { light: "#111" } },
        }}
      />
    )
    const style = container.querySelector("style")
    expect(style).not.toBeNull()
    expect(style?.textContent).toContain("--color-v: #111")
    expect(style?.textContent).toContain(".dark [data-chart=partial]")
  })

  it("ChartStyle falls back to color property when theme entry is missing", () => {
    const { container } = render(
      <ChartStyle
        id="fallback"
        config={{
          v: { label: "V", theme: { light: "#111" }, color: "#333" },
        }}
      />
    )
    const style = container.querySelector("style")
    expect(style).not.toBeNull()
    expect(style?.textContent).toContain("--color-v: #111")
    expect(style?.textContent).toContain("--color-v: #333")
  })

  it("ChartTooltipContent returns null when inactive", () => {
    const { container } = render(
      <ChartContainer config={CONFIG} id="tt1">
        <ChartTooltipContent active={false} payload={[]} />
      </ChartContainer>
    )
    expect(container.querySelector(".grid.min-w-\\[8rem\\]")).toBeNull()
  })

  it("ChartTooltipContent renders payload values when active", () => {
    render(
      <ChartContainer config={CONFIG} id="tt2">
        <ChartTooltipContent
          active
          label="Desktop"
          payload={[
            {
              value: 123,
              name: "desktop",
              dataKey: "desktop",
              color: "#ff0000",
              payload: { fill: "#ff0000" },
            } as never,
          ]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("123")).toBeInTheDocument()
    expect(screen.getAllByText("Desktop").length).toBeGreaterThan(0)
  })

  it("ChartTooltipContent hides label when hideLabel", () => {
    render(
      <ChartContainer config={CONFIG} id="tt3">
        <ChartTooltipContent
          active
          hideLabel
          payload={[
            {
              value: 5,
              name: "desktop",
              dataKey: "desktop",
              color: "#ff0000",
              payload: {},
            } as never,
          ]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("5")).toBeInTheDocument()
  })

  it("ChartLegendContent returns null without payload", () => {
    const { container } = render(
      <ChartContainer config={CONFIG} id="lg1">
        <ChartLegendContent payload={[]} />
      </ChartContainer>
    )
    expect(container.textContent).not.toContain("Desktop")
  })

  it("ChartLegendContent renders labels", () => {
    render(
      <ChartContainer config={CONFIG} id="lg2">
        <ChartLegendContent
          payload={[
            { value: "desktop", dataKey: "desktop", color: "#ff0000" } as never,
          ]}
        />
      </ChartContainer>
    )
    expect(screen.getByText("Desktop")).toBeInTheDocument()
  })

  it("forwards ref to container", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <ChartContainer config={CONFIG} ref={ref}>
        <div>x</div>
      </ChartContainer>
    )
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
  })
})
