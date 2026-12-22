import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { axe } from "vitest-axe"

import {
  DataTable,
  type DataTableColumn,
} from "../../src/components/ui/data-table"

type Person = { id: number; name: string; age: number }

const COLUMNS: DataTableColumn<Person>[] = [
  { id: "name", header: "Name", cell: (row) => row.name },
  { id: "age", header: "Age", cell: (row) => row.age },
]

const DATA: Person[] = [
  { id: 1, name: "Ada", age: 36 },
  { id: 2, name: "Grace", age: 85 },
]

describe("DataTable", () => {
  it("renders table with headers", () => {
    render(<DataTable columns={COLUMNS} data={DATA} />)
    expect(screen.getByRole("table")).toBeInTheDocument()
    expect(
      screen.getByRole("columnheader", { name: "Name" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("columnheader", { name: "Age" })
    ).toBeInTheDocument()
  })

  it("renders one row per datum with cells", () => {
    render(<DataTable columns={COLUMNS} data={DATA} />)
    expect(screen.getByRole("cell", { name: "Ada" })).toBeInTheDocument()
    expect(screen.getByRole("cell", { name: "Grace" })).toBeInTheDocument()
    expect(screen.getAllByRole("row")).toHaveLength(3)
  })

  it("renders custom header nodes", () => {
    const cols: DataTableColumn<Person>[] = [
      { id: "n", header: <span>Full Name</span>, cell: (r) => r.name },
    ]
    render(<DataTable columns={cols} data={DATA} />)
    expect(
      screen.getByRole("columnheader", { name: "Full Name" })
    ).toBeInTheDocument()
  })

  it("renders custom cell nodes", () => {
    const cols: DataTableColumn<Person>[] = [
      {
        id: "a",
        header: "Profile",
        cell: (r) => <button>{`Hi ${r.name}`}</button>,
      },
    ]
    render(<DataTable columns={cols} data={DATA} />)
    expect(screen.getByRole("button", { name: "Hi Ada" })).toBeInTheDocument()
  })

  it("shows default empty message when data is empty", () => {
    render(<DataTable columns={COLUMNS} data={[]} />)
    expect(screen.getByText("No results.")).toBeInTheDocument()
  })

  it("shows custom empty message", () => {
    render(
      <DataTable columns={COLUMNS} data={[]} emptyMessage="Nothing to show" />
    )
    expect(screen.getByText("Nothing to show")).toBeInTheDocument()
  })

  it("empty row spans all columns", () => {
    render(<DataTable columns={COLUMNS} data={[]} />)
    const cell = screen.getByRole("cell", { name: "No results." })
    expect(cell).toHaveAttribute("colSpan", "2")
  })

  it("uses getRowId for keys without duplicate warnings", () => {
    const { container } = render(
      <DataTable columns={COLUMNS} data={DATA} getRowId={(row) => row.id} />
    )
    expect(
      container.querySelector("tbody")?.querySelectorAll("tr")
    ).toHaveLength(2)
  })

  it("renders zero columns with empty message cell", () => {
    render(<DataTable<Person> columns={[]} data={[]} />)
    expect(screen.getByText("No results.")).toBeInTheDocument()
  })

  it("keeps header and body sections", () => {
    render(<DataTable columns={COLUMNS} data={DATA} />)
    const table = screen.getByRole("table")
    const headerRow = within(table).getAllByRole("row")[0]
    expect(within(headerRow).getAllByRole("columnheader")).toHaveLength(2)
  })

  it("handles large data sets", () => {
    const big = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      name: `User ${i}`,
      age: i,
    }))
    render(<DataTable columns={COLUMNS} data={big} />)
    expect(screen.getByRole("cell", { name: "User 49" })).toBeInTheDocument()
    expect(screen.getAllByRole("row")).toHaveLength(51)
  })

  it("has no axe violations", async () => {
    const { container } = render(<DataTable columns={COLUMNS} data={DATA} />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
