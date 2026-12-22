import { describe, expect, it } from "vitest"

import { cn } from "../../src/lib/utils.js"

describe("cn", () => {
  it("joins string classes", () => {
    expect(cn("foo", "bar")).toBe("foo bar")
  })

  it("returns an empty string with no arguments", () => {
    expect(cn()).toBe("")
  })

  it("ignores undefined, null, and false inputs", () => {
    expect(cn("foo", undefined, null, false, "bar")).toBe("foo bar")
  })

  it("flattens arrays of classes", () => {
    expect(cn(["foo", "bar"], "baz")).toBe("foo bar baz")
    expect(cn(["foo", ["bar", "baz"]])).toBe("foo bar baz")
  })

  it("supports conditional object syntax", () => {
    expect(cn({ foo: true, bar: false, baz: true })).toBe("foo baz")
    expect(cn("base", { active: true, disabled: false })).toBe("base active")
  })

  it("supports inline conditional classes", () => {
    const isActive = true
    const isDisabled = false
    expect(
      cn("btn", isActive && "btn-active", isDisabled && "btn-disabled")
    ).toBe("btn btn-active")
  })

  it("merges conflicting Tailwind classes with later winning", () => {
    expect(cn("px-2", "px-4")).toBe("px-4")
    expect(cn("bg-red-500", "bg-blue-500")).toBe("bg-blue-500")
    expect(cn("text-sm", "text-lg")).toBe("text-lg")
    expect(cn("mt-2", "mt-8")).toBe("mt-8")
  })

  it("keeps non-conflicting Tailwind classes", () => {
    expect(cn("mt-2", "mb-4")).toBe("mt-2 mb-4")
    expect(cn("flex", "flex-col", "gap-6")).toBe("flex flex-col gap-6")
  })

  it("merges across strings, arrays, and objects together", () => {
    expect(
      cn("px-2 py-1", ["px-4", { "font-bold": true, italic: false }])
    ).toBe("py-1 px-4 font-bold")
  })

  it("handles variant-style conditional composition", () => {
    const variant = "outline" as const
    expect(cn("btn", variant === "outline" && "border", "extra")).toBe(
      "btn border extra"
    )
  })
})
