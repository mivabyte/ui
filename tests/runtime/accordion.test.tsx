import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../src/components/ui/accordion"

function SingleAccordion(props?: {
  defaultValue?: string
  value?: string
  onValueChange?: (v: string) => void
  disabledItem?: boolean
  type?: "single" | "multiple"
}) {
  if (props?.type === "multiple") {
    return (
      <Accordion type="multiple" defaultValue={["a"]}>
        <AccordionItem value="a">
          <AccordionTrigger>First</AccordionTrigger>
          <AccordionContent>First content</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Second</AccordionTrigger>
          <AccordionContent>Second content</AccordionContent>
        </AccordionItem>
      </Accordion>
    )
  }
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={props?.defaultValue}
      value={props?.value}
      onValueChange={props?.onValueChange}
    >
      <AccordionItem value="item-1">
        <AccordionTrigger>Trigger one</AccordionTrigger>
        <AccordionContent>Content one</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2" disabled={props?.disabledItem}>
        <AccordionTrigger>Trigger two</AccordionTrigger>
        <AccordionContent>Content two</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

describe("Accordion", () => {
  it("renders triggers as buttons and keeps content collapsed by default", () => {
    render(<SingleAccordion />)
    expect(
      screen.getByRole("button", { name: "Trigger one" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Trigger two" })
    ).toBeInTheDocument()
    expect(screen.queryByText("Content one")).toBeNull()
    expect(screen.queryByText("Content two")).toBeNull()
  })

  it("expands content on trigger click and collapses on second click", async () => {
    const user = userEvent.setup()
    render(<SingleAccordion />)
    await user.click(screen.getByRole("button", { name: "Trigger one" }))
    expect(screen.getByText("Content one")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Trigger one" }))
    expect(screen.queryByText("Content one")).toBeNull()
  })

  it("only allows one open item at a time in single mode", async () => {
    const user = userEvent.setup()
    render(<SingleAccordion />)
    await user.click(screen.getByRole("button", { name: "Trigger one" }))
    await user.click(screen.getByRole("button", { name: "Trigger two" }))
    expect(screen.queryByText("Content one")).toBeNull()
    expect(screen.getByText("Content two")).toBeInTheDocument()
  })

  it("supports uncontrolled defaultValue", () => {
    render(<SingleAccordion defaultValue="item-1" />)
    expect(screen.getByText("Content one")).toBeInTheDocument()
    expect(screen.queryByText("Content two")).toBeNull()
  })

  it("supports controlled value and reports changes via onValueChange", async () => {
    const onValueChange = vi.fn()
    function Controlled() {
      const [value, setValue] = React.useState("item-1")
      return (
        <Accordion
          type="single"
          collapsible
          value={value}
          onValueChange={(v) => {
            onValueChange(v)
            setValue(v)
          }}
        >
          <AccordionItem value="item-1">
            <AccordionTrigger>Trigger one</AccordionTrigger>
            <AccordionContent>Content one</AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>Trigger two</AccordionTrigger>
            <AccordionContent>Content two</AccordionContent>
          </AccordionItem>
        </Accordion>
      )
    }
    const user = userEvent.setup()
    render(<Controlled />)
    expect(screen.getByText("Content one")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Trigger two" }))
    expect(onValueChange).toHaveBeenCalledWith("item-2")
    expect(screen.queryByText("Content one")).toBeNull()
    expect(screen.getByText("Content two")).toBeInTheDocument()
  })

  it("does not expand a disabled item", async () => {
    const user = userEvent.setup()
    render(<SingleAccordion disabledItem />)
    const trigger = screen.getByRole("button", { name: "Trigger two" })
    expect(trigger).toBeDisabled()
    await user.click(trigger)
    expect(screen.queryByText("Content two")).toBeNull()
  })

  it("toggles via Enter keyboard interaction", async () => {
    const user = userEvent.setup()
    render(<SingleAccordion />)
    const trigger = screen.getByRole("button", { name: "Trigger one" })
    trigger.focus()
    expect(trigger).toHaveFocus()
    await user.keyboard("{Enter}")
    expect(screen.getByText("Content one")).toBeInTheDocument()
    await user.keyboard("{Enter}")
    expect(screen.queryByText("Content one")).toBeNull()
  })

  it("supports multiple open items in multiple type", async () => {
    const user = userEvent.setup()
    render(<SingleAccordion type="multiple" />)
    expect(screen.getByText("First content")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Second" }))
    expect(screen.getByText("First content")).toBeInTheDocument()
    expect(screen.getByText("Second content")).toBeInTheDocument()
  })

  it("merges custom className on item, trigger, and content", async () => {
    const user = userEvent.setup()
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="x" className="custom-item">
          <AccordionTrigger className="custom-trigger">T</AccordionTrigger>
          <AccordionContent className="custom-content">C</AccordionContent>
        </AccordionItem>
      </Accordion>
    )
    const trigger = screen.getByRole("button", { name: "T" })
    expect(trigger).toHaveClass("custom-trigger")
    expect(trigger).toHaveClass("flex")
    await user.click(trigger)
    // AccordionContent applies className to its inner wrapper (shadcn pattern).
    expect(screen.getByText("C")).toHaveClass("custom-content")
    expect(screen.getByText("C")).toHaveClass("pb-4")
  })

  it("forwards refs to item, trigger, and content", () => {
    const itemRef = React.createRef<HTMLDivElement>()
    const triggerRef = React.createRef<HTMLButtonElement>()
    const contentRef = React.createRef<HTMLDivElement>()
    render(
      <Accordion type="single" collapsible defaultValue="x">
        <AccordionItem value="x" ref={itemRef}>
          <AccordionTrigger ref={triggerRef}>T</AccordionTrigger>
          <AccordionContent ref={contentRef}>C</AccordionContent>
        </AccordionItem>
      </Accordion>
    )
    expect(itemRef.current).toBeInstanceOf(HTMLDivElement)
    expect(triggerRef.current).toBeInstanceOf(HTMLButtonElement)
    expect(contentRef.current).toBeInstanceOf(HTMLDivElement)
  })

  it("exposes expanded state via aria-expanded and data-state", async () => {
    const user = userEvent.setup()
    render(<SingleAccordion />)
    const trigger = screen.getByRole("button", { name: "Trigger one" })
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(trigger).toHaveAttribute("data-state", "open")
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "false")
  })
})
