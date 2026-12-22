import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../src/components/ui/carousel.js"

const emblaMock = vi.hoisted(() => {
  const listeners = new Map<string, Set<(api?: unknown) => void>>()
  const scrollPrev = vi.fn()
  const scrollNext = vi.fn()
  const state = {
    canPrev: false,
    canNext: true,
    returnUndefinedApi: false,
    lastOptions: undefined as unknown,
    lastPlugins: undefined as unknown,
  }

  const api = {
    scrollPrev: vi.fn(() => scrollPrev()),
    scrollNext: vi.fn(() => scrollNext()),
    canScrollPrev: vi.fn(() => state.canPrev),
    canScrollNext: vi.fn(() => state.canNext),
    on: vi.fn((event: string, cb: (api?: unknown) => void) => {
      if (!listeners.has(event)) {
        listeners.set(event, new Set())
      }
      listeners.get(event)!.add(cb)
    }),
    off: vi.fn((event: string, cb: (api?: unknown) => void) => {
      listeners.get(event)?.delete(cb)
    }),
  }

  return {
    state,
    api,
    scrollPrev,
    scrollNext,
    listeners,
    emit: (event: string, eventApi: unknown) => {
      const cbs = Array.from(listeners.get(event) || [])
      cbs.forEach((cb) => cb(eventApi))
    },
    reset: () => {
      listeners.clear()
      scrollPrev.mockClear()
      scrollNext.mockClear()
      api.scrollPrev.mockClear()
      api.scrollNext.mockClear()
      api.canScrollPrev.mockClear()
      api.canScrollNext.mockClear()
      api.on.mockClear()
      api.off.mockClear()
      state.canPrev = false
      state.canNext = true
      state.returnUndefinedApi = false
      state.lastOptions = undefined
      state.lastPlugins = undefined
    },
  }
})

vi.mock("embla-carousel-react", () => ({
  default: (opts: unknown, plugins: unknown) => {
    emblaMock.state.lastOptions = opts
    emblaMock.state.lastPlugins = plugins
    if (emblaMock.state.returnUndefinedApi) {
      return [vi.fn(), undefined]
    }
    return [vi.fn(), emblaMock.api]
  },
}))

describe("Carousel runtime & accessibility", () => {
  afterEach(() => {
    emblaMock.reset()
  })

  it("renders carousel region, slides, and navigation controls", async () => {
    render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
          <CarouselItem>Slide 2</CarouselItem>
          <CarouselItem>Slide 3</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    )

    const carousel = screen.getByRole("region")
    expect(carousel).toHaveAttribute("aria-roledescription", "carousel")

    const slides = screen.getAllByRole("group")
    expect(slides).toHaveLength(3)
    expect(slides[0]).toHaveAttribute("aria-roledescription", "slide")
    expect(slides[0]).toHaveTextContent("Slide 1")

    const prevButton = screen.getByRole("button", { name: "Previous slide" })
    const nextButton = screen.getByRole("button", { name: "Next slide" })

    expect(prevButton).toBeInTheDocument()
    expect(nextButton).toBeInTheDocument()

    // Test keyboard interactions
    fireEvent.keyDown(carousel, { key: "ArrowRight" })
    fireEvent.keyDown(carousel, { key: "ArrowLeft" })

    const results = await axe.run(carousel)
    expect(results.violations).toEqual([])
  })

  it("throws an error when useCarousel is called outside Carousel provider", () => {
    expect(() =>
      render(<CarouselContent>Orphan content</CarouselContent>)
    ).toThrow("useCarousel must be used within a <Carousel />")
    expect(() => render(<CarouselItem>Orphan item</CarouselItem>)).toThrow(
      "useCarousel must be used within a <Carousel />"
    )
    expect(() => render(<CarouselPrevious />)).toThrow(
      "useCarousel must be used within a <Carousel />"
    )
    expect(() => render(<CarouselNext />)).toThrow(
      "useCarousel must be used within a <Carousel />"
    )
  })

  it("forwards embla API to setApi callback when provided", () => {
    const setApi = vi.fn()
    render(
      <Carousel setApi={setApi}>
        <CarouselContent>
          <CarouselItem>Slide</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(setApi).toHaveBeenCalledWith(emblaMock.api)
  })

  it("supports orientation='vertical' passing axis 'y' and applying vertical classes", () => {
    render(
      <Carousel orientation="vertical">
        <CarouselContent data-testid="content">
          <CarouselItem data-testid="item">Slide 1</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    )

    expect(emblaMock.state.lastOptions).toEqual(
      expect.objectContaining({ axis: "y" })
    )
    const content = screen.getByTestId("content")
    expect(content.className).toContain("-mt-4")
    expect(content.className).toContain("flex-col")

    const item = screen.getByTestId("item")
    expect(item.className).toContain("pt-4")

    const prevButton = screen.getByRole("button", { name: "Previous slide" })
    expect(prevButton.className).toContain("-top-12")
    expect(prevButton.className).toContain("rotate-90")

    const nextButton = screen.getByRole("button", { name: "Next slide" })
    expect(nextButton.className).toContain("-bottom-12")
    expect(nextButton.className).toContain("rotate-90")
  })

  it("evaluates orientation fallback when orientation prop is falsy or null", () => {
    const { unmount: unmount1 } = render(
      <Carousel orientation={"" as any} opts={{ axis: "y" }}>
        <CarouselContent data-testid="content-y">
          <CarouselItem>Slide</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(screen.getByTestId("content-y").className).toContain("flex-col")
    unmount1()

    const { unmount: unmount2 } = render(
      <Carousel orientation={null as any} opts={{ axis: "x" }}>
        <CarouselContent data-testid="content-x">
          <CarouselItem>Slide</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(screen.getByTestId("content-x").className).toContain("-ml-4")
    unmount2()

    render(
      <Carousel orientation={"" as any}>
        <CarouselContent data-testid="content-none">
          <CarouselItem>Slide</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    expect(screen.getByTestId("content-none").className).toContain("-ml-4")
  })

  it("calls scrollPrev and scrollNext when navigation buttons are clicked", async () => {
    emblaMock.state.canPrev = true
    emblaMock.state.canNext = true
    const user = userEvent.setup()

    render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    )

    await user.click(screen.getByRole("button", { name: "Previous slide" }))
    expect(emblaMock.scrollPrev).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole("button", { name: "Next slide" }))
    expect(emblaMock.scrollNext).toHaveBeenCalledTimes(1)
  })

  it("navigates on ArrowLeft and ArrowRight key presses and ignores other keys", () => {
    render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
        </CarouselContent>
      </Carousel>
    )

    const region = screen.getByRole("region")
    fireEvent.keyDown(region, { key: "ArrowRight" })
    expect(emblaMock.scrollNext).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(region, { key: "ArrowLeft" })
    expect(emblaMock.scrollPrev).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(region, { key: "ArrowUp" })
    expect(emblaMock.scrollNext).toHaveBeenCalledTimes(1)
    expect(emblaMock.scrollPrev).toHaveBeenCalledTimes(1)
  })

  it("updates button disabled state when select and reInit events fire", () => {
    render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    )

    const prevButton = screen.getByRole("button", { name: "Previous slide" })
    const nextButton = screen.getByRole("button", { name: "Next slide" })

    expect(prevButton).toBeDisabled()
    expect(nextButton).toBeEnabled()

    // Simulate embla state change on select
    emblaMock.state.canPrev = true
    emblaMock.state.canNext = false
    act(() => {
      emblaMock.emit("select", emblaMock.api)
    })

    expect(prevButton).toBeEnabled()
    expect(nextButton).toBeDisabled()

    // Simulate reInit event
    emblaMock.state.canPrev = true
    emblaMock.state.canNext = true
    act(() => {
      emblaMock.emit("reInit", emblaMock.api)
    })

    expect(prevButton).toBeEnabled()
    expect(nextButton).toBeEnabled()
  })

  it("removes select event listener on unmount", () => {
    const { unmount } = render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
        </CarouselContent>
      </Carousel>
    )

    expect(emblaMock.api.on).toHaveBeenCalledWith(
      "select",
      expect.any(Function)
    )
    expect(emblaMock.api.on).toHaveBeenCalledWith(
      "reInit",
      expect.any(Function)
    )
    unmount()
    expect(emblaMock.api.off).toHaveBeenCalledWith(
      "select",
      expect.any(Function)
    )
  })

  it("guards against null or undefined api in onSelect callback (lines 72-74)", () => {
    render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
        </CarouselContent>
      </Carousel>
    )

    // Call registered select listener with null and undefined to exercise the null-guard
    expect(() => {
      emblaMock.emit("select", null)
      emblaMock.emit("select", undefined)
      emblaMock.emit("reInit", null)
    }).not.toThrow()
  })

  it("handles undefined embla api without throwing", () => {
    emblaMock.state.returnUndefinedApi = true
    const setApi = vi.fn()

    const { unmount } = render(
      <Carousel setApi={setApi}>
        <CarouselContent>
          <CarouselItem>Slide 1</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    )

    expect(setApi).not.toHaveBeenCalled()
    const region = screen.getByRole("region")
    expect(() => {
      fireEvent.keyDown(region, { key: "ArrowLeft" })
      fireEvent.keyDown(region, { key: "ArrowRight" })
    }).not.toThrow()

    expect(() => unmount()).not.toThrow()
  })
})
