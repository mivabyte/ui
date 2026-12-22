import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../src/components/ui/breadcrumb"

function FullTrail() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/home">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Current</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

describe("Breadcrumb", () => {
  it("renders nav landmark with breadcrumb label", () => {
    render(<FullTrail />)
    expect(
      screen.getByRole("navigation", { name: "breadcrumb" })
    ).toBeInTheDocument()
  })

  it("renders list as ordered list", () => {
    render(<FullTrail />)
    expect(screen.getByRole("list")).toBeInTheDocument()
  })

  it("renders links with href", () => {
    render(<FullTrail />)
    const link = screen.getByRole("link", { name: "Home" })
    expect(link).toHaveAttribute("href", "/home")
  })

  it("renders current page with aria-current", () => {
    render(<FullTrail />)
    const page = screen.getByRole("link", { name: "Current" })
    expect(page).toHaveAttribute("aria-current", "page")
    expect(page).toHaveAttribute("aria-disabled", "true")
  })

  it("renders default separator chevron", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbSeparator data-testid="sep" />
        </BreadcrumbList>
      </Breadcrumb>
    )
    expect(screen.getByTestId("sep")).toBeInTheDocument()
    expect(screen.getByTestId("sep").querySelector("svg")).not.toBeNull()
  })

  it("renders custom separator children", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbSeparator data-testid="custom-sep">/</BreadcrumbSeparator>
        </BreadcrumbList>
      </Breadcrumb>
    )
    expect(screen.getByTestId("custom-sep")).toHaveTextContent("/")
  })

  it("renders ellipsis with More sr text", () => {
    render(<BreadcrumbEllipsis data-testid="ellipsis" />)
    expect(screen.getByTestId("ellipsis")).toHaveTextContent("More")
  })

  it("merges className on list element", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList data-testid="blist" className="custom-list" />
      </Breadcrumb>
    )
    const el = screen.getByTestId("blist")
    expect(el.className).toContain("custom-list")
    expect(el.className).toContain("flex")
  })

  it("merges className on item element", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem data-testid="bitem" className="custom-item">
            x
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    )
    expect(screen.getByTestId("bitem").className).toContain("custom-item")
  })

  it("supports asChild on BreadcrumbLink", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <button type="button">AsButton</button>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    )
    expect(screen.getByRole("button", { name: "AsButton" })).toBeInTheDocument()
  })

  it("forwards ref to nav element", () => {
    const ref = React.createRef<HTMLElement>()
    render(<Breadcrumb ref={ref} data-testid="nav" />)
    expect(ref.current).toBeInstanceOf(HTMLElement)
    expect(ref.current?.tagName).toBe("NAV")
  })

  it("separator is aria-hidden presentation", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbSeparator data-testid="hidden-sep" />
        </BreadcrumbList>
      </Breadcrumb>
    )
    const el = screen.getByTestId("hidden-sep")
    expect(el).toHaveAttribute("aria-hidden", "true")
  })
})
