import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { describe, expect, it, vi } from "vitest"

import { Questionnaire } from "../../src/components/ui/questionnaire.js"

describe("Questionnaire", () => {
  it("renders a form with default layout classes", () => {
    render(
      <Questionnaire aria-label="Survey">
        <p>Question one</p>
      </Questionnaire>
    )
    const form = screen.getByRole("form", { name: "Survey" })
    expect(form.tagName).toBe("FORM")
    expect(form).toHaveClass("flex", "flex-col", "gap-6")
    expect(screen.getByText("Question one")).toBeInTheDocument()
  })

  it("calls onSubmit when submitted", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    const user = userEvent.setup()
    render(
      <Questionnaire aria-label="Survey" onSubmit={onSubmit}>
        <button type="submit">Send</button>
      </Questionnaire>
    )
    await user.click(screen.getByRole("button", { name: "Send" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("supports submit via fireEvent with form data", () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <Questionnaire aria-label="Survey" onSubmit={onSubmit}>
        <label htmlFor="q-name">Name</label>
        <input id="q-name" name="name" defaultValue="Ada" />
      </Questionnaire>
    )
    fireEvent.submit(screen.getByRole("form", { name: "Survey" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText("Name")).toHaveValue("Ada")
  })

  it("merges custom className and forwards extra props", () => {
    render(
      <Questionnaire
        aria-label="Survey"
        id="survey-form"
        className="custom-form"
      >
        <p>Hi</p>
      </Questionnaire>
    )
    const form = screen.getByRole("form", { name: "Survey" })
    expect(form).toHaveClass("custom-form")
    expect(form).toHaveAttribute("id", "survey-form")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <Questionnaire aria-label="Survey">
        <label htmlFor="q-axe">Name</label>
        <input id="q-axe" name="name" />
        <button type="submit">Send</button>
      </Questionnaire>
    )
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
