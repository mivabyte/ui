import { expect, test, type Page } from "@playwright/test"

function collectBrowserErrors(page: Page) {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  return errors
}

test("theme shell attributes switch without errors", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page)
  await page.setViewportSize({ width: 1024, height: 800 })
  await page.goto("/")

  const shell = page.locator("[data-theme]")
  await expect(shell).toHaveAttribute("data-theme", "product")
  await expect(shell).toHaveAttribute("data-density", "comfortable")

  await shell.evaluate((node) => {
    node.setAttribute("data-theme", "editorial")
    node.setAttribute("data-density", "compact")
    node.classList.add("dark")
  })

  await expect(shell).toHaveAttribute("data-theme", "editorial")
  await expect(shell).toHaveAttribute("data-density", "compact")
  await expect(shell).toHaveClass(/dark/)
  await expect(
    page.getByRole("heading", { name: "Vite React 19 consumer" })
  ).toBeVisible()
  expect(browserErrors).toEqual([])
})

test("dark mode switches CSS token values", async ({ page }) => {
  const browserErrors = collectBrowserErrors(page)
  await page.goto("/")

  const shell = page.locator("[data-theme]")
  const backgroundOf = (selector: string) =>
    page
      .locator(selector)
      .evaluate((node) => getComputedStyle(node).backgroundColor)

  const lightBackground = await backgroundOf("body")
  await shell.evaluate((node) => node.classList.add("dark"))
  const darkBackground = await backgroundOf("body")

  expect(lightBackground).toBeTruthy()
  expect(darkBackground).toBeTruthy()
  expect(darkBackground).not.toBe(lightBackground)
  expect(browserErrors).toEqual([])
})

test("sidebar trigger stays named and focusable under forced colors", async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page)
  await page.emulateMedia({ forcedColors: "active" })
  await page.goto("/")

  const trigger = page.locator('[data-sidebar="trigger"]')
  await expect(trigger).toHaveAccessibleName("Toggle Sidebar")
  await trigger.focus()
  await expect(trigger).toBeFocused()
  expect(browserErrors).toEqual([])
})

test("RTL inherits through mobile navigation without horizontal overflow", async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await page.locator("html").evaluate((node) => {
    node.setAttribute("dir", "rtl")
  })

  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  expect(
    await page
      .locator("html")
      .evaluate((node) => getComputedStyle(node).direction)
  ).toBe("rtl")

  const trigger = page.locator('[data-sidebar="trigger"]')
  await trigger.click()
  const navigation = page.getByRole("dialog", { name: "Sidebar" })
  await expect(navigation).toBeVisible()
  await expect(navigation).toContainText("Consumer navigation")
  expect(
    await navigation.evaluate((node) => getComputedStyle(node).direction)
  ).toBe("rtl")

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1
    )
  ).toBe(true)

  await page.keyboard.press("Escape")
  await expect(navigation).toBeHidden()
  await expect(trigger).toBeFocused()
  expect(browserErrors).toEqual([])
})
