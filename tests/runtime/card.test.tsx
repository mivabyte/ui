import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../src/components/ui/card"

describe("Card", () => {
  it("renders card container as div", () => {
    render(<Card data-testid="card">Body</Card>)
    const el = screen.getByTestId("card")
    expect(el.tagName).toBe("DIV")
    expect(el).toHaveTextContent("Body")
  })

  it("applies base card classes", () => {
    render(<Card data-testid="card">x</Card>)
    const el = screen.getByTestId("card")
    expect(el.className).toContain("rounded-xl")
    expect(el.className).toContain("border")
    expect(el.className).toContain("bg-card")
  })

  it("merges custom className on Card", () => {
    render(
      <Card data-testid="card" className="custom-card">
        x
      </Card>
    )
    const el = screen.getByTestId("card")
    expect(el.className).toContain("custom-card")
    expect(el.className).toContain("rounded-xl")
  })

  it("renders header with spacing classes", () => {
    render(<CardHeader data-testid="header">H</CardHeader>)
    const el = screen.getByTestId("header")
    expect(el.className).toContain("p-6")
    expect(el).toHaveTextContent("H")
  })

  it("renders title with semibold", () => {
    render(<CardTitle>Title text</CardTitle>)
    const el = screen.getByText("Title text")
    expect(el.className).toContain("font-semibold")
  })

  it("renders description muted", () => {
    render(<CardDescription>Desc text</CardDescription>)
    const el = screen.getByText("Desc text")
    expect(el.className).toContain("text-muted-foreground")
  })

  it("renders content with pt-0", () => {
    render(<CardContent data-testid="content">C</CardContent>)
    expect(screen.getByTestId("content").className).toContain("pt-0")
  })

  it("renders footer flex", () => {
    render(<CardFooter data-testid="footer">F</CardFooter>)
    const el = screen.getByTestId("footer")
    expect(el.className).toContain("flex")
    expect(el.className).toContain("items-center")
  })

  it("composes full card with all sub-components", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Full Title</CardTitle>
          <CardDescription>Full desc</CardDescription>
        </CardHeader>
        <CardContent>Full body</CardContent>
        <CardFooter>Full foot</CardFooter>
      </Card>
    )
    expect(screen.getByText("Full Title")).toBeInTheDocument()
    expect(screen.getByText("Full desc")).toBeInTheDocument()
    expect(screen.getByText("Full body")).toBeInTheDocument()
    expect(screen.getByText("Full foot")).toBeInTheDocument()
  })

  it("merges className on sub-components", () => {
    render(<CardTitle className="t-extra">T</CardTitle>)
    expect(screen.getByText("T").className).toContain("t-extra")
    render(
      <CardContent data-testid="c2" className="c-extra">
        x
      </CardContent>
    )
    expect(screen.getByTestId("c2").className).toContain("c-extra")
  })

  it("forwards refs to card elements", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <Card ref={ref} data-testid="r">
        x
      </Card>
    )
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
  })

  it("renders empty card without crashing", () => {
    render(<Card data-testid="empty" />)
    expect(screen.getByTestId("empty")).toBeInTheDocument()
  })
})
