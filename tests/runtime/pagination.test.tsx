import { render, screen } from "@testing-library/react"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../src/components/ui/pagination.js"

describe("Pagination", () => {
  it("renders a navigation landmark labelled pagination", () => {
    render(<Pagination />)
    expect(
      screen.getByRole("navigation", { name: "pagination" })
    ).toBeInTheDocument()
  })

  it("renders content list with items and links", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationLink href="/p/1">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="/p/2">2</PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    )
    expect(screen.getByRole("list")).toBeInTheDocument()
    expect(screen.getAllByRole("listitem")).toHaveLength(2)
    expect(screen.getByRole("link", { name: "1" })).toHaveAttribute(
      "href",
      "/p/1"
    )
  })

  it("marks the active link with aria-current=page and outline styling", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationLink href="/p/2" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="/p/3">3</PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    )
    const active = screen.getByRole("link", { name: "2" })
    expect(active).toHaveAttribute("aria-current", "page")
    const inactive = screen.getByRole("link", { name: "3" })
    expect(inactive).not.toHaveAttribute("aria-current")
  })

  it("renders previous/next controls with accessible labels", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="/p/1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="/p/3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    )
    const prev = screen.getByRole("link", { name: "Go to previous page" })
    const next = screen.getByRole("link", { name: "Go to next page" })
    expect(prev).toHaveTextContent("Previous")
    expect(next).toHaveTextContent("Next")
    expect(prev).toHaveAttribute("href", "/p/1")
    expect(next).toHaveAttribute("href", "/p/3")
  })

  it("renders an ellipsis hidden from assistive tech with sr-only text", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    )
    const label = screen.getByText("More pages")
    expect(label).toHaveClass("sr-only")
    expect(label.parentElement).toHaveAttribute("aria-hidden", "true")
  })

  it("merges custom className on nav, content, and links", () => {
    render(
      <Pagination className="custom-nav">
        <PaginationContent className="custom-content">
          <PaginationItem>
            <PaginationLink href="/p/1" className="custom-link">
              1
            </PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    )
    expect(screen.getByRole("navigation")).toHaveClass("custom-nav")
    expect(screen.getByRole("list")).toHaveClass("custom-content")
    expect(screen.getByRole("link")).toHaveClass("custom-link")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="/p/1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="/p/1">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="/p/2" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="/p/3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
