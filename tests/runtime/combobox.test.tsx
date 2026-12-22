import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import { Combobox } from "../../src/components/ui/combobox"

const OPTIONS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
]

describe("Combobox", () => {
  it("renders trigger button with placeholder", () => {
    render(<Combobox options={OPTIONS} />)
    expect(screen.getByRole("combobox")).toBeInTheDocument()
    expect(screen.getByRole("combobox")).toHaveTextContent(
      "Select an option..."
    )
    // Regression: role=combobox never takes its accessible name from content,
    // so the trigger must expose selection-or-placeholder via aria-label.
    expect(screen.getByRole("combobox")).toHaveAccessibleName(
      "Select an option..."
    )
  })

  it("shows selected option label", () => {
    render(<Combobox options={OPTIONS} value="banana" />)
    expect(screen.getByRole("combobox")).toHaveTextContent("Banana")
  })

  it("uses custom placeholder", () => {
    render(<Combobox options={OPTIONS} placeholder="Pick fruit" />)
    expect(screen.getByRole("combobox")).toHaveTextContent("Pick fruit")
  })

  it("opens listbox on trigger click", async () => {
    const user = userEvent.setup()
    render(<Combobox options={OPTIONS} />)
    await user.click(screen.getByRole("combobox"))
    await waitFor(() => {
      expect(screen.getByRole("listbox")).toBeInTheDocument()
    })
    expect(screen.getByRole("option", { name: "Apple" })).toBeInTheDocument()
    expect(screen.getByRole("option", { name: "Banana" })).toBeInTheDocument()
  })

  it("sets aria-expanded when open", async () => {
    const user = userEvent.setup()
    render(<Combobox options={OPTIONS} />)
    const trigger = screen.getByRole("combobox")
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    await user.click(trigger)
    await waitFor(() => {
      expect(screen.getByRole("listbox")).toBeInTheDocument()
    })
    expect(trigger).toHaveAttribute("aria-expanded", "true")
  })

  it("selects an option and calls onValueChange", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    function Controlled() {
      const [value, setValue] = React.useState<string>("")
      return (
        <Combobox
          options={OPTIONS}
          value={value}
          onValueChange={(v) => {
            setValue(v)
            onValueChange(v)
          }}
        />
      )
    }
    render(<Controlled />)
    await user.click(screen.getByRole("combobox"))
    await waitFor(() => screen.getByRole("option", { name: "Banana" }))
    await user.click(screen.getByRole("option", { name: "Banana" }))
    expect(onValueChange).toHaveBeenCalledWith("banana")
    expect(screen.getByRole("combobox")).toHaveTextContent("Banana")
  })

  it("clears value when selecting the already-selected option", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Combobox options={OPTIONS} value="apple" onValueChange={onValueChange} />
    )
    await user.click(screen.getByRole("combobox"))
    await waitFor(() => screen.getByRole("option", { name: "Apple" }))
    await user.click(screen.getByRole("option", { name: "Apple" }))
    expect(onValueChange).toHaveBeenCalledWith("")
  })

  it("filters options via search input", async () => {
    const user = userEvent.setup()
    render(<Combobox options={OPTIONS} />)
    await user.click(screen.getByRole("combobox"))
    const search = await screen.findByPlaceholderText("Search...")
    await user.type(search, "cher")
    await waitFor(() => {
      expect(screen.getByRole("option", { name: "Cherry" })).toBeInTheDocument()
    })
  })

  it("shows empty message when no option matches", async () => {
    const user = userEvent.setup()
    render(<Combobox options={OPTIONS} emptyMessage="Nothing here" />)
    await user.click(screen.getByRole("combobox"))
    const search = await screen.findByPlaceholderText("Search...")
    await user.type(search, "zzz-no-match")
    await waitFor(() => {
      expect(screen.getByText("Nothing here")).toBeInTheDocument()
    })
  })

  it("renders empty options list with empty message", async () => {
    const user = userEvent.setup()
    render(<Combobox options={[]} />)
    await user.click(screen.getByRole("combobox"))
    await waitFor(() => {
      expect(screen.getByText("No option found.")).toBeInTheDocument()
    })
  })

  it("merges className on trigger button", () => {
    render(<Combobox options={OPTIONS} className="combo-extra" />)
    expect(screen.getByRole("combobox").className).toContain("combo-extra")
  })

  it("has no axe violations on trigger (button-name off: trigger uses content as combobox value)", async () => {
    const { container } = render(<Combobox options={OPTIONS} value="apple" />)
    const r = await axe(container, {
      rules: { "button-name": { enabled: false } },
    })
    expect(r.violations).toEqual([])
  })
})
