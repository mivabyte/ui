import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "../../src/components/ui/input-otp"

// jsdom lacks document.elementFromPoint, which input-otp calls on a timer.
if (typeof document.elementFromPoint !== "function") {
  document.elementFromPoint = () => null
}

interface SixDigitOTPProps {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => unknown
  onComplete?: (...args: never[]) => unknown
  disabled?: boolean
  containerClassName?: string
  className?: string
}

const SixDigitOTP = React.forwardRef<HTMLInputElement, SixDigitOTPProps>(
  function SixDigitOTP(props, ref) {
    return (
      <InputOTP ref={ref} maxLength={6} aria-label="One-time code" {...props}>
        <InputOTPGroup data-testid="otp-group-a">
          <InputOTPSlot index={0} data-testid="otp-slot-0" />
          <InputOTPSlot index={1} data-testid="otp-slot-1" />
          <InputOTPSlot index={2} data-testid="otp-slot-2" />
        </InputOTPGroup>
        <InputOTPSeparator data-testid="otp-separator" />
        <InputOTPGroup data-testid="otp-group-b">
          <InputOTPSlot index={3} data-testid="otp-slot-3" />
          <InputOTPSlot index={4} data-testid="otp-slot-4" />
          <InputOTPSlot index={5} data-testid="otp-slot-5" />
        </InputOTPGroup>
      </InputOTP>
    )
  }
)

function hiddenInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector("input")
  if (!input) throw new Error("OTP hidden input not found")
  return input as HTMLInputElement
}

describe("InputOTP", () => {
  it("renders groups, slots, and separator", () => {
    const { container } = render(<SixDigitOTP />)
    expect(screen.getByTestId("otp-group-a")).toBeInTheDocument()
    expect(screen.getByTestId("otp-group-b")).toBeInTheDocument()
    for (let i = 0; i < 6; i += 1) {
      expect(screen.getByTestId(`otp-slot-${i}`)).toBeInTheDocument()
    }
    expect(screen.getByTestId("otp-separator")).toHaveAttribute(
      "role",
      "separator"
    )
    expect(hiddenInput(container)).toBeInTheDocument()
  })

  it("types digits into slots and reports the value via onChange", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { container } = render(<SixDigitOTP onChange={onChange} />)
    const input = hiddenInput(container)
    await user.click(input)
    await user.keyboard("123456")
    expect(onChange).toHaveBeenLastCalledWith("123456")
    expect(screen.getByTestId("otp-slot-0")).toHaveTextContent("1")
    expect(screen.getByTestId("otp-slot-5")).toHaveTextContent("6")
  })

  it("supports a controlled value", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState("")
      return <SixDigitOTP value={value} onChange={setValue} />
    }
    const { container } = render(<Controlled />)
    await user.click(hiddenInput(container))
    await user.keyboard("42")
    expect(screen.getByTestId("otp-slot-0")).toHaveTextContent("4")
    expect(screen.getByTestId("otp-slot-1")).toHaveTextContent("2")
    expect(screen.getByTestId("otp-slot-2")).toHaveTextContent("")
  })

  it("enforces maxLength by truncating extra digits", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { container } = render(
      <InputOTP maxLength={4} onChange={onChange} aria-label="Four digit code">
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
    )
    await user.click(hiddenInput(container))
    await user.keyboard("123456")
    expect(onChange).toHaveBeenLastCalledWith("1234")
  })

  it("calls onComplete when all slots are filled", async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    const { container } = render(<SixDigitOTP onComplete={onComplete} />)
    await user.click(hiddenInput(container))
    await user.keyboard("123456")
    expect(onComplete).toHaveBeenCalledWith("123456")
  })

  it("supports disabled state", () => {
    const { container } = render(<SixDigitOTP disabled />)
    expect(hiddenInput(container)).toBeDisabled()
  })

  it("merges containerClassName and className", () => {
    const { container } = render(
      <SixDigitOTP
        containerClassName="custom-otp-container"
        className="custom-otp"
      />
    )
    const root = container.querySelector(".custom-otp-container") as HTMLElement
    expect(root).not.toBeNull()
    expect(root.className).toContain("items-center")
    expect(hiddenInput(container).className).toContain("custom-otp")
  })

  it("merges custom className on group and slot", () => {
    render(
      <InputOTP maxLength={1} aria-label="Single">
        <InputOTPGroup data-testid="g" className="custom-group">
          <InputOTPSlot index={0} data-testid="s" className="custom-slot" />
        </InputOTPGroup>
      </InputOTP>
    )
    expect(screen.getByTestId("g").className).toContain("custom-group")
    const slot = screen.getByTestId("s")
    expect(slot.className).toContain("custom-slot")
    expect(slot.className).toContain("border-input")
  })

  it("forwards refs to the hidden input", () => {
    const ref = React.createRef<HTMLInputElement>()
    render(<SixDigitOTP ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
  })

  it("has no axe violations for a labelled OTP input", async () => {
    const { container } = render(<SixDigitOTP />)
    expect(hiddenInput(container)).toHaveAttribute(
      "aria-label",
      "One-time code"
    )
    const result = await axe(container)
    expect(result.violations).toEqual([])
  })
})
