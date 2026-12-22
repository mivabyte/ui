import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { axe } from "vitest-axe"

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "../../src/components/ui/field"
import { Input } from "../../src/components/ui/input"

describe("Field", () => {
  it("renders a vertical group by default", () => {
    render(
      <Field data-testid="field">
        <span>child</span>
      </Field>
    )
    const field = screen.getByTestId("field")
    expect(field).toHaveAttribute("role", "group")
    expect(field).toHaveAttribute("data-slot", "field")
    expect(field).toHaveAttribute("data-orientation", "vertical")
    expect(field.className).toContain("flex-col")
  })

  it("supports horizontal and responsive orientations", () => {
    const { rerender } = render(
      <Field data-testid="field" orientation="horizontal">
        <span>child</span>
      </Field>
    )
    const field = screen.getByTestId("field")
    expect(field).toHaveAttribute("data-orientation", "horizontal")
    expect(field.className).toContain("flex-row")

    rerender(
      <Field data-testid="field" orientation="responsive">
        <span>child</span>
      </Field>
    )
    expect(screen.getByTestId("field")).toHaveAttribute(
      "data-orientation",
      "responsive"
    )
    expect(screen.getByTestId("field").className).toContain("flex-col")
  })

  it("merges custom className without dropping orientation styles", () => {
    render(
      <Field
        data-testid="field"
        orientation="horizontal"
        className="custom-field"
      >
        <span>child</span>
      </Field>
    )
    const field = screen.getByTestId("field")
    expect(field.className).toContain("custom-field")
    expect(field.className).toContain("flex-row")
  })

  it("renders set, legend variants, group, content, title, and description", () => {
    render(
      <FieldSet data-testid="fieldset">
        <FieldLegend data-testid="legend">Preferences</FieldLegend>
        <FieldGroup data-testid="group">
          <Field data-testid="field">
            <FieldContent data-testid="content">
              <FieldTitle data-testid="title">Notifications</FieldTitle>
              <FieldDescription data-testid="desc">
                Choose how we reach you.
              </FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </FieldSet>
    )
    expect(screen.getByTestId("fieldset").tagName).toBe("FIELDSET")
    const legend = screen.getByTestId("legend")
    expect(legend.tagName).toBe("LEGEND")
    expect(legend).toHaveAttribute("data-variant", "legend")
    expect(legend).toHaveTextContent("Preferences")
    expect(screen.getByTestId("group")).toHaveAttribute(
      "data-slot",
      "field-group"
    )
    expect(screen.getByTestId("content")).toHaveAttribute(
      "data-slot",
      "field-content"
    )
    expect(screen.getByTestId("title")).toHaveTextContent("Notifications")
    expect(screen.getByTestId("desc")).toHaveTextContent(
      "Choose how we reach you."
    )
  })

  it("renders the legend label variant", () => {
    render(
      <FieldLegend data-testid="legend" variant="label">
        Section
      </FieldLegend>
    )
    expect(screen.getByTestId("legend")).toHaveAttribute(
      "data-variant",
      "label"
    )
  })

  it("associates FieldLabel with a control via htmlFor", () => {
    render(
      <Field>
        <FieldLabel htmlFor="field-email">Email</FieldLabel>
        <Input id="field-email" placeholder="you@example.com" />
      </Field>
    )
    const input = screen.getByLabelText("Email")
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute("id", "field-email")
  })

  it("renders a separator with and without content", () => {
    const { rerender } = render(<FieldSeparator data-testid="sep" />)
    expect(screen.getByTestId("sep")).toHaveAttribute("data-content", "false")
    expect(
      screen.getByTestId("sep").querySelector("hr, [role='separator'], div")
    ).not.toBeNull()

    rerender(
      <FieldSeparator data-testid="sep">or continue with</FieldSeparator>
    )
    const withContent = screen.getByTestId("sep")
    expect(withContent).toHaveAttribute("data-content", "true")
    expect(withContent).toHaveTextContent("or continue with")
  })

  it("renders FieldError from children", () => {
    render(<FieldError>Something went wrong</FieldError>)
    const alert = screen.getByRole("alert")
    expect(alert).toHaveAttribute("data-slot", "field-error")
    expect(alert).toHaveTextContent("Something went wrong")
  })

  it("renders a single error message from the errors array", () => {
    render(<FieldError errors={[{ message: "Email is required" }]} />)
    const alert = screen.getByRole("alert")
    expect(alert).toHaveTextContent("Email is required")
    expect(alert.querySelector("ul")).toBeNull()
  })

  it("renders multiple errors as a list", () => {
    render(
      <FieldError
        errors={[{ message: "Too short" }, { message: "Missing number" }]}
      />
    )
    const alert = screen.getByRole("alert")
    const items = alert.querySelectorAll("li")
    expect(items).toHaveLength(2)
    expect(alert).toHaveTextContent("Too short")
    expect(alert).toHaveTextContent("Missing number")
  })

  it("renders nothing when there are no errors and no children", () => {
    const { container } = render(<FieldError />)
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    expect(container).toBeEmptyDOMElement()
  })

  it("skips entries without a message in the errors list", () => {
    render(<FieldError errors={[{ message: "Real problem" }, {}, undefined]} />)
    const alert = screen.getByRole("alert")
    expect(alert.querySelectorAll("li")).toHaveLength(1)
    expect(alert).toHaveTextContent("Real problem")
  })

  it("merges custom className on label, description, and error", () => {
    render(
      <Field>
        <FieldLabel data-testid="flabel" className="custom-label">
          Name
        </FieldLabel>
        <FieldDescription data-testid="fdesc" className="custom-desc">
          Your name
        </FieldDescription>
        <FieldError data-testid="ferr" className="custom-error">
          Bad name
        </FieldError>
      </Field>
    )
    expect(screen.getByTestId("flabel").className).toContain("custom-label")
    expect(screen.getByTestId("fdesc").className).toContain("custom-desc")
    expect(screen.getByTestId("ferr").className).toContain("custom-error")
    expect(screen.getByTestId("ferr").className).toContain("text-destructive")
  })

  it("has no axe violations for an associated label, input, description, and error", async () => {
    const { container } = render(
      <Field>
        <FieldLabel htmlFor="axe-email">Email address</FieldLabel>
        <Input
          id="axe-email"
          aria-describedby="axe-email-desc axe-email-error"
          placeholder="you@example.com"
        />
        <FieldDescription id="axe-email-desc">
          We will never share your email.
        </FieldDescription>
        <FieldError id="axe-email-error" errors={[{ message: "Invalid" }]} />
      </Field>
    )
    expect(screen.getByLabelText("Email address")).toBeInTheDocument()
    const result = await axe(container)
    expect(result.violations).toEqual([])
  })
})
