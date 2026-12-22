import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "../../src/components/ui/alert"

describe("Alert", () => {
  it("renders with role alert by default", () => {
    render(<Alert>Something happened</Alert>)
    const alert = screen.getByRole("alert")
    expect(alert).toBeInTheDocument()
    expect(alert).toHaveTextContent("Something happened")
  })

  it("applies the default variant classes", () => {
    render(<Alert>Default</Alert>)
    const alert = screen.getByRole("alert")
    expect(alert).toHaveClass("bg-background")
    expect(alert).toHaveClass("text-foreground")
    expect(alert).not.toHaveClass("text-destructive")
  })

  it("applies the destructive variant classes", () => {
    render(<Alert variant="destructive">Danger</Alert>)
    const alert = screen.getByRole("alert")
    expect(alert).toHaveClass("text-destructive")
    expect(alert).not.toHaveClass("bg-background")
  })

  it("merges a custom className with variant classes", () => {
    render(
      <Alert variant="destructive" className="my-alert">
        Custom
      </Alert>
    )
    const alert = screen.getByRole("alert")
    expect(alert).toHaveClass("my-alert")
    expect(alert).toHaveClass("text-destructive")
  })

  it("renders title and description sub-components", () => {
    render(
      <Alert>
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Details go here.</AlertDescription>
      </Alert>
    )
    expect(screen.getByText("Heads up")).toBeInTheDocument()
    expect(screen.getByText("Details go here.")).toBeInTheDocument()
    expect(screen.getByText("Heads up").tagName).toBe("H5")
  })

  it("forwards custom classNames on title and description", () => {
    render(
      <Alert>
        <AlertTitle className="title-x">T</AlertTitle>
        <AlertDescription className="desc-x">D</AlertDescription>
      </Alert>
    )
    expect(screen.getByText("T")).toHaveClass("title-x")
    expect(screen.getByText("T")).toHaveClass("font-medium")
    expect(screen.getByText("D")).toHaveClass("desc-x")
  })

  it("forwards refs to alert, title, and description", () => {
    const alertRef = React.createRef<HTMLDivElement>()
    const titleRef = React.createRef<HTMLParagraphElement>()
    const descRef = React.createRef<HTMLParagraphElement>()
    render(
      <Alert ref={alertRef}>
        <AlertTitle ref={titleRef}>T</AlertTitle>
        <AlertDescription ref={descRef}>D</AlertDescription>
      </Alert>
    )
    expect(alertRef.current).toBeInstanceOf(HTMLDivElement)
    expect(titleRef.current?.tagName).toBe("H5")
    expect(descRef.current?.tagName).toBe("DIV")
  })

  it("spreads extra HTML attributes onto the alert", () => {
    render(<Alert data-testid="alert-box">Hi</Alert>)
    expect(screen.getByTestId("alert-box")).toHaveRole("alert")
  })

  it("renders empty children without crashing", () => {
    render(<Alert data-testid="empty-alert">{null}</Alert>)
    expect(screen.getByTestId("empty-alert")).toBeInTheDocument()
    expect(screen.getByTestId("empty-alert")).toHaveTextContent("")
  })
})
