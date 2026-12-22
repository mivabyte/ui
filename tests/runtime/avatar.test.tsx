import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../src/components/ui/avatar"

describe("Avatar", () => {
  it("renders the avatar root", () => {
    render(
      <Avatar data-testid="avatar">
        <AvatarFallback>AB</AvatarFallback>
      </Avatar>
    )
    expect(screen.getByTestId("avatar")).toBeInTheDocument()
  })

  it("shows fallback text when no image is loaded", async () => {
    render(
      <Avatar>
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
    )
    expect(await screen.findByText("JD")).toBeInTheDocument()
  })

  it("shows fallback when the image has no src", async () => {
    render(
      <Avatar>
        <AvatarImage alt="user" />
        <AvatarFallback>FB</AvatarFallback>
      </Avatar>
    )
    expect(await screen.findByText("FB")).toBeInTheDocument()
  })

  it("applies base shape classes to the root", () => {
    render(
      <Avatar data-testid="avatar">
        <AvatarFallback>AB</AvatarFallback>
      </Avatar>
    )
    const root = screen.getByTestId("avatar")
    expect(root).toHaveClass("rounded-full")
    expect(root).toHaveClass("overflow-hidden")
  })

  it("merges custom classNames on root and fallback", async () => {
    render(
      <Avatar className="avatar-x" data-testid="avatar">
        <AvatarFallback className="fallback-x">AB</AvatarFallback>
      </Avatar>
    )
    expect(screen.getByTestId("avatar")).toHaveClass("avatar-x")
    expect(await screen.findByText("AB")).toHaveClass("fallback-x")
  })

  it("applies fallback centering classes", async () => {
    render(
      <Avatar>
        <AvatarFallback>AB</AvatarFallback>
      </Avatar>
    )
    const fallback = await screen.findByText("AB")
    expect(fallback).toHaveClass("bg-muted")
    expect(fallback).toHaveClass("rounded-full")
  })

  it("forwards refs to root, image, and fallback", async () => {
    const rootRef = React.createRef<HTMLSpanElement>()
    const imageRef = React.createRef<HTMLImageElement>()
    const fallbackRef = React.createRef<HTMLSpanElement>()
    render(
      <Avatar ref={rootRef}>
        <AvatarImage ref={imageRef} alt="u" />
        <AvatarFallback ref={fallbackRef}>AB</AvatarFallback>
      </Avatar>
    )
    expect(rootRef.current).toBeInstanceOf(HTMLElement)
    // Image renders nothing until loaded in jsdom, ref stays null
    expect(imageRef.current).toBeNull()
    expect(await screen.findByText("AB")).toBeInTheDocument()
    expect(fallbackRef.current).toBeInstanceOf(HTMLElement)
  })
})
