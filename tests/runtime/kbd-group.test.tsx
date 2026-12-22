import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { KbdGroup } from "../../src/components/ui/kbd-group"
import { Kbd } from "../../src/components/ui/kbd"

describe("KbdGroup", () => {
  it("renders grouped keys with separators between them by default", () => {
    const { container } = render(
      <KbdGroup data-testid="group">
        <Kbd>Ctrl</Kbd>
        <Kbd>Shift</Kbd>
        <Kbd>P</Kbd>
      </KbdGroup>
    )
    const group = screen.getByTestId("group")
    expect(group).toBeInTheDocument()
    expect(group).toHaveTextContent("Ctrl")
    expect(group).toHaveTextContent("Shift")
    expect(group).toHaveTextContent("P")
    expect(
      container.querySelectorAll('[data-orientation="vertical"]')
    ).toHaveLength(2)
  })

  it("renders no separators when separator is false", () => {
    const { container } = render(
      <KbdGroup data-testid="group" separator={false}>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    )
    expect(screen.getByTestId("group")).toHaveTextContent("CtrlK")
    expect(
      container.querySelectorAll('[data-orientation="vertical"]')
    ).toHaveLength(0)
  })

  it("renders no separator for a single key", () => {
    const { container } = render(
      <KbdGroup data-testid="group">
        <Kbd>Esc</Kbd>
      </KbdGroup>
    )
    expect(screen.getByTestId("group")).toHaveTextContent("Esc")
    expect(
      container.querySelectorAll('[data-orientation="vertical"]')
    ).toHaveLength(0)
  })

  it("filters out non-element children", () => {
    const { container } = render(
      <KbdGroup data-testid="group">
        <Kbd>A</Kbd>
        {"plain string child"}
        {42}
        {null}
        <Kbd>B</Kbd>
      </KbdGroup>
    )
    const group = screen.getByTestId("group")
    expect(group).toHaveTextContent("AB")
    expect(group).not.toHaveTextContent("plain string child")
    expect(group).not.toHaveTextContent("42")
    expect(
      container.querySelectorAll('[data-orientation="vertical"]')
    ).toHaveLength(1)
  })

  it("appends custom className to the group container", () => {
    render(
      <KbdGroup data-testid="group" className="custom-kbd-group">
        <Kbd>A</Kbd>
      </KbdGroup>
    )
    const group = screen.getByTestId("group")
    expect(group.className).toContain("custom-kbd-group")
    expect(group.className).toContain("inline-flex")
  })

  it("passes through extra props such as aria-label", () => {
    render(
      <KbdGroup data-testid="group" aria-label="Keyboard shortcuts">
        <Kbd>A</Kbd>
      </KbdGroup>
    )
    expect(screen.getByTestId("group")).toHaveAttribute(
      "aria-label",
      "Keyboard shortcuts"
    )
  })
})
