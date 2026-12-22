import { useState } from "react"
import { Button } from "ui/button"
import { Calendar } from "ui/calendar"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "ui/carousel"
import { Combobox } from "ui/combobox"
import { DataTable } from "ui/data-table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "ui/drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "ui/dropdown-menu"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "ui/input-otp"
import { Label } from "ui/label"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "ui/navigation-menu"
import { Popover, PopoverContent, PopoverTrigger } from "ui/popover"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "ui/resizable"

const FRAMEWORKS = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
]

const ROWS = [
  { id: 1, name: "Alice", role: "Developer" },
  { id: 2, name: "Bob", role: "Designer" },
]

export function KeyboardTestbed() {
  const [menuAction, setMenuAction] = useState("")
  const [framework, setFramework] = useState("")
  const [otp, setOtp] = useState("")

  return (
    <main className="mx-auto grid w-full max-w-2xl gap-8 p-8">
      <h1 className="text-2xl font-semibold">Keyboard Testbed</h1>

      <section className="grid gap-2">
        <h2 className="text-lg font-medium">Menu</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Open dropdown menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => setMenuAction("profile")}>
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setMenuAction("settings")}>
              Settings
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div data-testid="menu-action">{menuAction}</div>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-medium">Navigation</h2>
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Nav Products</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink data-testid="nav-link" href="#">
                  Product overview
                </NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </section>

      <section className="grid gap-2" data-testid="section-calendar">
        <h2 className="text-lg font-medium">Calendar</h2>
        <Calendar defaultMonth={new Date(2026, 0, 1)} />
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-medium" id="framework-heading">
          Framework search
        </h2>
        <Combobox
          options={FRAMEWORKS}
          value={framework}
          onValueChange={setFramework}
          placeholder="Select a framework"
          searchPlaceholder="Search frameworks"
        />
        <div data-testid="framework-value">{framework}</div>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-medium">Carousel</h2>
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide one</CarouselItem>
            <CarouselItem>Slide two</CarouselItem>
            <CarouselItem>Slide three</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-medium">Resizable</h2>
        <ResizablePanelGroup orientation="horizontal" className="min-h-24">
          <ResizablePanel defaultSize={50}>Left</ResizablePanel>
          <ResizableHandle id="resize-handle" aria-label="Resize panels" />
          <ResizablePanel defaultSize={50}>Right</ResizablePanel>
        </ResizablePanelGroup>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-medium">Date picker</h2>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Select custom date</Button>
          </PopoverTrigger>
          <PopoverContent>
            <Calendar defaultMonth={new Date(2026, 0, 1)} />
          </PopoverContent>
        </Popover>
      </section>

      <section className="grid gap-2">
        <Label htmlFor="otp-input">One-time code</Label>
        <InputOTP
          id="otp-input"
          maxLength={4}
          value={otp}
          onChange={setOtp}
          aria-label="One-time code"
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
        <div data-testid="otp-display">{otp}</div>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-medium">Drawer</h2>
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline">Open test drawer</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Drawer Title</DrawerTitle>
            </DrawerHeader>
          </DrawerContent>
        </Drawer>
      </section>

      <section className="grid gap-2" data-testid="section-datatable">
        <h2 className="text-lg font-medium">Data table</h2>
        <DataTable
          columns={[
            { id: "name", header: "Name", cell: (row) => row.name },
            { id: "role", header: "Role", cell: (row) => row.role },
          ]}
          data={ROWS}
          getRowId={(row) => row.id}
        />
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-medium">Hidden dialog probe</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Open hidden probe</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Probe dialog</DialogTitle>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </section>
    </main>
  )
}
