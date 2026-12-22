import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "../../src/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../src/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../../src/components/ui/dialog"
import { Field, FieldLabel } from "../../src/components/ui/field"
import { Input } from "../../src/components/ui/input"
import { Label } from "../../src/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/ui/select"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../src/components/ui/tabs"
import { Toast, toast } from "../../src/components/ui/toast"

function ContactForm({ onSubmit }: { onSubmit: (name: string) => void }) {
  const [name, setName] = React.useState("")
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contact</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit(name)
          }}
        >
          <Field>
            <FieldLabel htmlFor="contact-name">Name</FieldLabel>
            <Input
              id="contact-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <Button type="submit">Save</Button>
        </form>
      </CardContent>
    </Card>
  )
}

describe("cross-component integration", () => {
  it("submits a card/field/input/button form with the typed value", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<ContactForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText("Name"), "Ada")
    await user.click(screen.getByRole("button", { name: "Save" }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith("Ada")
  })

  it("associates labels with inputs across the form", () => {
    render(<ContactForm onSubmit={() => {}} />)
    expect(screen.getByLabelText("Name")).toBe(screen.getByRole("textbox"))
  })

  it("opens a dialog from a trigger and closes it via escape", async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open settings</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <p>Dialog body</p>
        </DialogContent>
      </Dialog>
    )

    expect(screen.queryByText("Dialog body")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Open settings" }))
    expect(await screen.findByText("Dialog body")).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() =>
      expect(screen.queryByText("Dialog body")).not.toBeInTheDocument()
    )
  })

  it("shows a toast when a button action fires", async () => {
    const user = userEvent.setup()
    render(
      <div>
        <Toast />
        <Button onClick={() => toast.success("Saved")}>Notify</Button>
      </div>
    )

    await user.click(screen.getByRole("button", { name: "Notify" }))
    expect(await screen.findByText("Saved")).toBeInTheDocument()
  })

  it("switches tab panels built from card content", async () => {
    const user = userEvent.setup()
    render(
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">First</TabsTrigger>
          <TabsTrigger value="two">Second</TabsTrigger>
        </TabsList>
        <TabsContent value="one">
          <Card>
            <CardContent>Panel one</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="two">
          <Card>
            <CardContent>Panel two</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    )

    expect(screen.getByText("Panel one")).toBeInTheDocument()
    await user.click(screen.getByRole("tab", { name: "Second" }))
    expect(await screen.findByText("Panel two")).toBeInTheDocument()
  })

  it("selects a value from a labelled select", async () => {
    const user = userEvent.setup()
    render(
      <div>
        <Label htmlFor="discipline">Discipline</Label>
        <Select defaultValue="design">
          <SelectTrigger id="discipline">
            <SelectValue placeholder="Pick one" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="design">Design</SelectItem>
            <SelectItem value="engineering">Engineering</SelectItem>
          </SelectContent>
        </Select>
      </div>
    )

    const trigger = screen.getByRole("combobox", { name: "Discipline" })
    await user.click(trigger)
    await user.click(await screen.findByRole("option", { name: "Engineering" }))
    expect(trigger).toHaveTextContent("Engineering")
  })
})
