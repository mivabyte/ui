import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Attachment } from "../../src/components/ui/attachment"

describe("Attachment", () => {
  it("renders children", () => {
    render(<Attachment>file.pdf</Attachment>)
    expect(screen.getByText("file.pdf")).toBeInTheDocument()
  })

  it("applies the base attachment classes", () => {
    render(<Attachment data-testid="att">x</Attachment>)
    const el = screen.getByTestId("att")
    expect(el).toHaveClass("flex")
    expect(el).toHaveClass("rounded-md")
    expect(el).toHaveClass("border")
    expect(el).toHaveClass("bg-background")
  })

  it("merges a custom className", () => {
    render(
      <Attachment className="custom-att" data-testid="att">
        x
      </Attachment>
    )
    const el = screen.getByTestId("att")
    expect(el).toHaveClass("custom-att")
    expect(el).toHaveClass("flex")
  })

  it("spreads extra HTML attributes", () => {
    render(
      <Attachment data-testid="att" aria-label="attachment preview">
        x
      </Attachment>
    )
    expect(screen.getByTestId("att")).toHaveAttribute(
      "aria-label",
      "attachment preview"
    )
  })

  it("renders complex children composition", () => {
    render(
      <Attachment data-testid="att">
        <span>thumb</span>
        <span>name.txt</span>
        <button>Remove</button>
      </Attachment>
    )
    expect(screen.getByText("thumb")).toBeInTheDocument()
    expect(screen.getByText("name.txt")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Remove" })).toBeInTheDocument()
  })

  it("renders empty content without crashing", () => {
    render(<Attachment data-testid="att">{null}</Attachment>)
    expect(screen.getByTestId("att")).toBeInTheDocument()
    expect(screen.getByTestId("att")).toHaveTextContent("")
  })
})
