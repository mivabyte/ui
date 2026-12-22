import { act, render, screen, waitFor } from "@testing-library/react"
import { axe } from "vitest-axe"
import { afterEach, describe, expect, it } from "vitest"

import { Toast, toast } from "../../src/components/ui/toast.js"

afterEach(() => {
  toast.dismiss()
})

describe("Toast (sonner wrapper)", () => {
  it("renders the sonner toaster region", async () => {
    // Sonner only mounts the toaster list once a toast exists.
    render(<Toast />)
    act(() => {
      toast("Region probe", { duration: Infinity })
    })
    expect(await screen.findByText("Region probe")).toBeInTheDocument()
    expect(document.querySelector("[data-sonner-toaster]")).toBeInTheDocument()
  })

  it("displays a message toast and returns an id", async () => {
    render(<Toast />)
    let id: string | number | undefined
    act(() => {
      id = toast("Hello toast")
    })
    expect(id).toBeDefined()
    expect(await screen.findByText("Hello toast")).toBeInTheDocument()
  })

  it("displays success and error variants", async () => {
    render(<Toast />)
    act(() => {
      toast.success("Saved successfully")
      toast.error("Something failed")
    })
    expect(await screen.findByText("Saved successfully")).toBeInTheDocument()
    expect(await screen.findByText("Something failed")).toBeInTheDocument()
  })

  it("dismisses toasts on demand", async () => {
    render(<Toast />)
    act(() => {
      toast("Ephemeral message", { duration: Infinity })
    })
    expect(await screen.findByText("Ephemeral message")).toBeInTheDocument()
    act(() => {
      toast.dismiss()
    })
    await waitFor(() =>
      expect(screen.queryByText("Ephemeral message")).not.toBeInTheDocument()
    )
  })

  it("exposes the toast function API", () => {
    expect(typeof toast).toBe("function")
    expect(typeof toast.success).toBe("function")
    expect(typeof toast.error).toBe("function")
    expect(typeof toast.dismiss).toBe("function")
    expect(typeof toast.promise).toBe("function")
  })

  it("has no axe violations with a toast visible", async () => {
    render(<Toast />)
    act(() => {
      toast("Audited toast", { duration: Infinity })
    })
    await screen.findByText("Audited toast")
    const toaster = document.querySelector(
      "[data-sonner-toaster]"
    ) as HTMLElement
    expect(toaster).toBeInTheDocument()
    const r = await axe(toaster)
    expect(r.violations).toEqual([])
  })
})
