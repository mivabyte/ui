import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { NativeSelect } from "../../src/components/ui/native-select"

function CountrySelect(props: React.ComponentProps<typeof NativeSelect>) {
  return (
    <NativeSelect aria-label="Country" {...props}>
      <option value="">Select a country</option>
      <option value="de">Germany</option>
      <option value="fr">France</option>
    </NativeSelect>
  )
}

describe("NativeSelect", () => {
  it("renders a combobox with options", () => {
    render(<CountrySelect />)
    const select = screen.getByRole("combobox", { name: "Country" })
    expect(select.tagName).toBe("SELECT")
    expect(screen.getByRole("option", { name: "Germany" })).toHaveValue("de")
    expect(screen.getByRole("option", { name: "France" })).toHaveValue("fr")
    expect(
      screen.getByRole("option", { name: "Select a country" })
    ).toHaveValue("")
  })

  it("supports uncontrolled selection with defaultValue", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<CountrySelect defaultValue="de" onChange={onChange} />)
    const select = screen.getByRole("combobox", { name: "Country" })
    expect(select).toHaveValue("de")
    await user.selectOptions(select, "fr")
    expect(select).toHaveValue("fr")
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("supports controlled value", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState("de")
      return (
        <CountrySelect
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      )
    }
    render(<Controlled />)
    const select = screen.getByRole("combobox", { name: "Country" })
    expect(select).toHaveValue("de")
    await user.selectOptions(select, "fr")
    expect(select).toHaveValue("fr")
  })

  it("handles disabled state", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<CountrySelect disabled onChange={onChange} />)
    const select = screen.getByRole("combobox", { name: "Country" })
    expect(select).toBeDisabled()
    expect(select.className).toContain("disabled:opacity-50")
    expect(onChange).not.toHaveBeenCalled()
    await user.selectOptions(select, "fr").catch(() => undefined)
    expect(select).toHaveValue("")
  })

  it("supports required and invalid states", () => {
    render(
      <NativeSelect aria-label="Required country" required aria-invalid="true">
        <option value="">Select</option>
        <option value="de">Germany</option>
      </NativeSelect>
    )
    const select = screen.getByRole("combobox", { name: "Required country" })
    expect(select).toBeRequired()
    expect(select).toHaveAttribute("aria-invalid", "true")
  })

  it("supports multiple selection", async () => {
    const user = userEvent.setup()
    render(
      <NativeSelect aria-label="Countries" multiple defaultValue={["de"]}>
        <option value="de">Germany</option>
        <option value="fr">France</option>
      </NativeSelect>
    )
    const select = screen.getByRole("listbox", { name: "Countries" })
    await user.selectOptions(select, ["de", "fr"])
    expect(
      (screen.getByRole("option", { name: "Germany" }) as HTMLOptionElement)
        .selected
    ).toBe(true)
    expect(
      (screen.getByRole("option", { name: "France" }) as HTMLOptionElement)
        .selected
    ).toBe(true)
  })

  it("merges custom className without dropping base styles", () => {
    render(<CountrySelect className="custom-select" />)
    const select = screen.getByRole("combobox", { name: "Country" })
    expect(select.className).toContain("custom-select")
    expect(select.className).toContain("rounded-md")
    expect(select.className).toContain("border-input")
  })

  it("forwards refs to the select element", () => {
    const ref = React.createRef<HTMLSelectElement>()
    render(<CountrySelect ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLSelectElement)
    expect(ref.current).toBe(screen.getByRole("combobox", { name: "Country" }))
  })

  it("keeps the placeholder option selected for an empty value", () => {
    render(<CountrySelect defaultValue="" />)
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveValue("")
    expect(
      screen.getByRole("option", { name: "Select a country" })
    ).toBeInTheDocument()
  })
})
