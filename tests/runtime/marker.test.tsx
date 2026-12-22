import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Marker } from "../../src/components/ui/marker"

describe("Marker", () => {
  it("renders highlighted text inside a span", () => {
    render(<Marker data-testid="marker">important</Marker>)
    const marker = screen.getByTestId("marker")
    expect(marker.tagName).toBe("SPAN")
    expect(marker).toHaveTextContent("important")
  })

  it("applies base highlight styles", () => {
    render(<Marker data-testid="marker">term</Marker>)
    const marker = screen.getByTestId("marker")
    expect(marker.className).toContain("rounded")
    expect(marker.className).toContain("bg-muted")
  })

  it("merges custom className without dropping base styles", () => {
    render(
      <Marker data-testid="marker" className="custom-marker">
        term
      </Marker>
    )
    const marker = screen.getByTestId("marker")
    expect(marker.className).toContain("custom-marker")
    expect(marker.className).toContain("bg-muted")
  })

  it("renders inline within surrounding text", () => {
    render(
      <p>
        Search results for <Marker data-testid="marker">query</Marker> below.
      </p>
    )
    expect(screen.getByTestId("marker")).toHaveTextContent("query")
    expect(screen.getByText(/Search results for/)).toBeInTheDocument()
  })

  it("passes through extra props", () => {
    render(
      <Marker data-testid="marker" title="Matched text">
        match
      </Marker>
    )
    expect(screen.getByTestId("marker")).toHaveAttribute(
      "title",
      "Matched text"
    )
  })

  it("renders an empty span when given no children", () => {
    render(<Marker data-testid="marker" />)
    const marker = screen.getByTestId("marker")
    expect(marker).toBeInTheDocument()
    expect(marker).toBeEmptyDOMElement()
  })
})
