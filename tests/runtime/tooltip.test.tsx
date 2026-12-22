import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../src/components/ui/tooltip.js"

function HoverTip() {
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent>Save changes</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

describe("Tooltip", () => {
  it("renders the trigger without visible content initially", () => {
    render(<HoverTip />)
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument()
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
  })

  it("reveals content on hover", async () => {
    const user = userEvent.setup()
    render(<HoverTip />)
    await user.hover(screen.getByRole("button", { name: "Save" }))
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Save changes")
  })

  it("reveals content on keyboard focus", async () => {
    render(<HoverTip />)
    screen.getByRole("button", { name: "Save" }).focus()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Save changes")
  })

  it("supports controlled open state", () => {
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip open>
          <TooltipTrigger>Save</TooltipTrigger>
          <TooltipContent>Save changes</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
    expect(screen.getByRole("tooltip")).toHaveTextContent("Save changes")
  })

  it("merges custom className into the content", () => {
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip open>
          <TooltipTrigger>Save</TooltipTrigger>
          <TooltipContent className="custom-tip">Tip</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
    expect(screen.getByRole("tooltip")).toHaveClass("custom-tip")
  })

  it("has no axe violations on the trigger", async () => {
    const { container } = render(<HoverTip />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })

  it("has no axe violations while open", async () => {
    const user = userEvent.setup()
    render(<HoverTip />)
    await user.hover(screen.getByRole("button", { name: "Save" }))
    const tip = await screen.findByRole("tooltip")
    const r = await axe(tip)
    expect(r.violations).toEqual([])
  })
})
