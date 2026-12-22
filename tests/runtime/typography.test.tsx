import { render, screen } from "@testing-library/react"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import { Typography } from "../../src/components/ui/typography.js"

describe("Typography", () => {
  it("renders headings with the matching element", () => {
    const { rerender } = render(<Typography variant="h1">Title one</Typography>)
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Title one"
    )
    rerender(<Typography variant="h2">Title two</Typography>)
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument()
    rerender(<Typography variant="h3">Title three</Typography>)
    expect(screen.getByRole("heading", { level: 3 })).toBeInTheDocument()
    rerender(<Typography variant="h4">Title four</Typography>)
    expect(screen.getByRole("heading", { level: 4 })).toBeInTheDocument()
  })

  it("applies heading scale classes", () => {
    const { rerender } = render(<Typography variant="h1">A</Typography>)
    expect(screen.getByRole("heading").className).toContain("text-4xl")
    rerender(<Typography variant="h2">B</Typography>)
    expect(screen.getByRole("heading").className).toContain("text-3xl")
    rerender(<Typography variant="h3">C</Typography>)
    expect(screen.getByRole("heading").className).toContain("text-2xl")
    rerender(<Typography variant="h4">D</Typography>)
    expect(screen.getByRole("heading").className).toContain("text-xl")
  })

  it("renders paragraph variants as paragraphs", () => {
    const { rerender } = render(<Typography variant="p">Body</Typography>)
    let el = screen.getByText("Body")
    expect(el.tagName).toBe("P")
    expect(el.className).toContain("leading-7")
    rerender(<Typography variant="lead">Lead</Typography>)
    el = screen.getByText("Lead")
    expect(el.tagName).toBe("P")
    expect(el.className).toContain("text-muted-foreground")
    rerender(<Typography variant="small">Fine print</Typography>)
    el = screen.getByText("Fine print")
    expect(el.tagName).toBe("P")
    expect(el.className).toContain("text-sm")
  })

  it("defaults to the paragraph variant", () => {
    render(<Typography>Default body</Typography>)
    const el = screen.getByText("Default body")
    expect(el.tagName).toBe("P")
    expect(el.className).toContain("text-base")
  })

  it("merges custom className and forwards props", () => {
    render(
      <Typography variant="h2" className="custom-type" id="main-heading">
        Hello
      </Typography>
    )
    const el = screen.getByRole("heading", { level: 2 })
    expect(el).toHaveClass("custom-type", "text-3xl")
    expect(el).toHaveAttribute("id", "main-heading")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <main>
        <Typography variant="h1">Page title</Typography>
        <Typography variant="lead">Intro paragraph</Typography>
        <Typography variant="p">Body paragraph</Typography>
        <Typography variant="small">Footnote</Typography>
      </main>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
