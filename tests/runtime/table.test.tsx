import { render, screen, within } from "@testing-library/react"
import { axe } from "vitest-axe"
import { describe, expect, it } from "vitest"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../../src/components/ui/table.js"

function SampleTable() {
  return (
    <Table>
      <TableCaption>Team members</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Ada</TableCell>
          <TableCell>Engineer</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Grace</TableCell>
          <TableCell>Designer</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>2</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

describe("Table", () => {
  it("renders a table with caption, headers, body, and footer", () => {
    render(<SampleTable />)
    const table = screen.getByRole("table")
    expect(table).toBeInTheDocument()
    expect(screen.getByText("Team members").tagName).toBe("CAPTION")
    expect(
      screen.getAllByRole("columnheader").map((c) => c.textContent)
    ).toEqual(["Name", "Role"])
    expect(screen.getAllByRole("row")).toHaveLength(4)
    expect(screen.getAllByRole("cell").map((c) => c.textContent)).toEqual([
      "Ada",
      "Engineer",
      "Grace",
      "Designer",
      "Total",
      "2",
    ])
  })

  it("scopes header queries within row groups", () => {
    render(<SampleTable />)
    const table = screen.getByRole("table")
    const groups = within(table).getAllByRole("rowgroup")
    expect(groups).toHaveLength(3)
    expect(within(groups[0]).getAllByRole("columnheader")).toHaveLength(2)
  })

  it("applies base table classes and merges className", () => {
    render(
      <Table className="custom-table">
        <TableBody>
          <TableRow className="custom-row">
            <TableCell className="custom-cell">x</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(screen.getByRole("table")).toHaveClass("custom-table", "w-full")
    expect(screen.getByRole("row")).toHaveClass("custom-row")
    expect(screen.getByRole("cell")).toHaveClass("custom-cell")
  })

  it("marks head cells with muted styling hooks", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="extra-head">Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(screen.getByRole("columnheader")).toHaveClass("extra-head")
  })

  it("has no axe violations", async () => {
    const { container } = render(<SampleTable />)
    const r = await axe(container)
    expect(r.violations).toEqual([])
  })
})
