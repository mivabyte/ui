import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../src/components/ui/carousel"

function ThreeSlides() {
  return (
    <Carousel>
      <CarouselContent>
        <CarouselItem>Slide A</CarouselItem>
        <CarouselItem>Slide B</CarouselItem>
        <CarouselItem>Slide C</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}

describe("Carousel extended", () => {
  it("renders region with carousel roledescription", () => {
    render(<ThreeSlides />)
    const region = screen.getByRole("region")
    expect(region).toHaveAttribute("aria-roledescription", "carousel")
  })

  it("renders slides as groups with slide roledescription", () => {
    render(<ThreeSlides />)
    const slides = screen.getAllByRole("group")
    expect(slides).toHaveLength(3)
    for (const s of slides) {
      expect(s).toHaveAttribute("aria-roledescription", "slide")
    }
  })

  it("merges className on region element", () => {
    render(
      <Carousel className="carousel-extra">
        <CarouselContent>
          <CarouselItem>x</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(screen.getByRole("region").className).toContain("carousel-extra")
  })

  it("horizontal content uses row layout classes", () => {
    render(
      <Carousel orientation="horizontal">
        <CarouselContent data-testid="content">
          <CarouselItem>x</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    const el = screen.getByTestId("content")
    expect(el.className).toContain("flex")
    expect(el.className).toContain("-ml-4")
  })

  it("vertical content uses column layout classes", () => {
    render(
      <Carousel orientation="vertical">
        <CarouselContent data-testid="vcontent">
          <CarouselItem>x</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(screen.getByTestId("vcontent").className).toContain("flex-col")
  })

  it("vertical items use top padding", () => {
    render(
      <Carousel orientation="vertical">
        <CarouselContent>
          <CarouselItem data-testid="vitem">V</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(screen.getByTestId("vitem").className).toContain("pt-4")
  })

  it("renders prev/next buttons disabled initially", () => {
    render(<ThreeSlides />)
    expect(
      screen.getByRole("button", { name: "Previous slide" })
    ).toBeDisabled()
    expect(screen.getByRole("button", { name: "Next slide" })).toBeDisabled()
  })

  it("prev/next buttons expose sr-only labels", () => {
    render(<ThreeSlides />)
    expect(screen.getByText("Previous slide")).toBeInTheDocument()
    expect(screen.getByText("Next slide")).toBeInTheDocument()
  })

  it("supports custom variant and className on nav buttons", () => {
    render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>x</CarouselItem>
        </CarouselContent>
        <CarouselPrevious variant="destructive" className="prev-extra" />
        <CarouselNext variant="secondary" className="next-extra" />
      </Carousel>
    )
    expect(
      screen.getByRole("button", { name: "Previous slide" }).className
    ).toContain("prev-extra")
    expect(
      screen.getByRole("button", { name: "Next slide" }).className
    ).toContain("next-extra")
  })

  it("handles ArrowLeft/ArrowRight keyboard without crashing", () => {
    render(<ThreeSlides />)
    const region = screen.getByRole("region")
    fireEvent.keyDown(region, { key: "ArrowRight" })
    fireEvent.keyDown(region, { key: "ArrowLeft" })
    expect(screen.getAllByRole("group")).toHaveLength(3)
  })

  it("clicking nav buttons does not crash when nothing scrollable", async () => {
    const user = userEvent.setup()
    render(<ThreeSlides />)
    await user.click(screen.getByRole("button", { name: "Next slide" }))
    expect(screen.getByText("Slide A")).toBeInTheDocument()
  })

  it("accepts setApi prop without crashing", () => {
    const setApi = vi.fn()
    render(
      <Carousel setApi={setApi}>
        <CarouselContent>
          <CarouselItem>x</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(screen.getByRole("region")).toBeInTheDocument()
  })

  it("forwards ref to region div", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <Carousel ref={ref}>
        <CarouselContent>
          <CarouselItem>x</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
  })

  it("throws when CarouselContent used outside Carousel", () => {
    expect(() => render(<CarouselContent>orphan</CarouselContent>)).toThrow()
  })
})
