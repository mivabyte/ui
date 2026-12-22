import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../src/components/ui/empty"

describe("Empty", () => {
  it("renders a container with the empty slot and children", () => {
    render(
      <Empty data-testid="empty-root">
        <EmptyTitle>No results</EmptyTitle>
      </Empty>
    )
    const root = screen.getByTestId("empty-root")
    expect(root).toBeInTheDocument()
    expect(root).toHaveAttribute("data-slot", "empty")
    expect(root.className).toContain("flex-col")
    expect(screen.getByText("No results")).toBeInTheDocument()
  })

  it("merges custom className on the root", () => {
    render(<Empty data-testid="empty-root" className="custom-empty" />)
    const root = screen.getByTestId("empty-root")
    expect(root.className).toContain("custom-empty")
    expect(root.className).toContain("text-center")
  })

  it("renders header, title, description, and content slots", () => {
    render(
      <Empty>
        <EmptyHeader data-testid="empty-header">
          <EmptyMedia data-testid="empty-media">icon</EmptyMedia>
          <EmptyTitle data-testid="empty-title">Nothing here</EmptyTitle>
          <EmptyDescription data-testid="empty-desc">
            Try a different search.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent data-testid="empty-content">
          <button type="button">Create item</button>
        </EmptyContent>
      </Empty>
    )
    expect(screen.getByTestId("empty-header")).toHaveAttribute(
      "data-slot",
      "empty-header"
    )
    expect(screen.getByTestId("empty-title")).toHaveAttribute(
      "data-slot",
      "empty-title"
    )
    expect(screen.getByTestId("empty-desc")).toHaveAttribute(
      "data-slot",
      "empty-description"
    )
    expect(screen.getByTestId("empty-content")).toHaveAttribute(
      "data-slot",
      "empty-content"
    )
    expect(
      screen.getByRole("button", { name: "Create item" })
    ).toBeInTheDocument()
  })

  it("renders EmptyMedia with the default variant by default", () => {
    render(<EmptyMedia data-testid="media">M</EmptyMedia>)
    const media = screen.getByTestId("media")
    expect(media).toHaveAttribute("data-variant", "default")
    expect(media.className).toContain("bg-transparent")
    expect(media).toHaveTextContent("M")
  })

  it("renders EmptyMedia with the icon variant styles", () => {
    render(
      <EmptyMedia data-testid="media-icon" variant="icon">
        M
      </EmptyMedia>
    )
    const media = screen.getByTestId("media-icon")
    expect(media).toHaveAttribute("data-variant", "icon")
    expect(media.className).toContain("size-10")
    expect(media.className).toContain("rounded-lg")
  })

  it("merges custom className on every sub-component", () => {
    render(
      <Empty>
        <EmptyHeader data-testid="h" className="custom-header">
          <EmptyMedia data-testid="m" className="custom-media" />
          <EmptyTitle data-testid="t" className="custom-title">
            T
          </EmptyTitle>
          <EmptyDescription data-testid="d" className="custom-desc">
            D
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent data-testid="c" className="custom-content">
          C
        </EmptyContent>
      </Empty>
    )
    expect(screen.getByTestId("h").className).toContain("custom-header")
    expect(screen.getByTestId("m").className).toContain("custom-media")
    expect(screen.getByTestId("t").className).toContain("custom-title")
    expect(screen.getByTestId("d").className).toContain("custom-desc")
    expect(screen.getByTestId("c").className).toContain("custom-content")
  })

  it("supports links inside the description", () => {
    render(
      <Empty>
        <EmptyDescription>
          Read the <a href="/docs">docs</a> to learn more.
        </EmptyDescription>
      </Empty>
    )
    const link = screen.getByRole("link", { name: "docs" })
    expect(link).toHaveAttribute("href", "/docs")
    expect(screen.getByText(/Read the/)).toBeInTheDocument()
  })

  it("renders an empty container when given no children", () => {
    const { container } = render(<Empty data-testid="empty-root" />)
    const root = screen.getByTestId("empty-root")
    expect(root).toBeInTheDocument()
    expect(root).toBeEmptyDOMElement()
    expect(container.querySelector('[data-slot="empty"]')).toBe(root)
  })

  it("passes through extra props such as id and aria-label", () => {
    render(
      <Empty
        data-testid="empty-root"
        id="empty-state"
        aria-label="Empty state"
      />
    )
    const root = screen.getByTestId("empty-root")
    expect(root).toHaveAttribute("id", "empty-state")
    expect(root).toHaveAttribute("aria-label", "Empty state")
  })
})
