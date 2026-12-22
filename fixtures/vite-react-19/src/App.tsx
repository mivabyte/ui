import { Button } from "ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "ui/dialog"
import { Input } from "ui/input"
import { Label } from "ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "ui/sheet"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "ui/sidebar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "ui/tooltip"

export function App() {
  return (
    <SidebarProvider defaultOpen>
      <Sidebar>
        <SidebarHeader>
          <strong>Consumer navigation</strong>
          <SidebarInput placeholder="Search" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>Dashboard</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>Projects</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>Consumer footer</SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <main
          data-theme="product"
          data-density="comfortable"
          className="mx-auto grid w-full max-w-2xl gap-6 p-8"
        >
          <div className="flex items-center gap-2">
            <SidebarTrigger />
          </div>
          <h1 className="text-2xl font-semibold">Vite React 19 consumer</h1>
          <p className="text-sm text-muted-foreground">
            This page compiles against the packed ui distribution.
          </p>
          <Card>
            <CardHeader>
              <CardTitle>Consumer probe</CardTitle>
              <CardDescription>
                The fixture exercises the root barrel, component subpaths,
                forms, overlays, tabs, sidebar, and packaged styles.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="consumer-email">Email</Label>
                <Input
                  id="consumer-email"
                  type="email"
                  placeholder="you@example.com"
                />
                <p className="text-xs text-muted-foreground">
                  Used only to verify the consumer form API.
                </p>
              </div>
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="details">Details</TabsTrigger>
                </TabsList>
                <TabsContent value="overview">
                  Root and subpath imports compile.
                </TabsContent>
                <TabsContent value="details">
                  Tailwind package styles compile.
                </TabsContent>
              </Tabs>
              <div className="flex flex-wrap gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>Open dialog</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Consumer dialog</DialogTitle>
                      <DialogDescription>
                        Focus management is exercised from the packed
                        distribution.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                      <Label htmlFor="dialog-email">Dialog email</Label>
                      <Input
                        id="dialog-email"
                        type="email"
                        placeholder="dialog@example.com"
                      />
                    </div>
                  </DialogContent>
                </Dialog>
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline">Open sheet</Button>
                  </SheetTrigger>
                  <SheetContent>
                    <SheetHeader>
                      <SheetTitle>Consumer sheet</SheetTitle>
                      <SheetDescription>
                        Sheet focus management is exercised from the packed
                        distribution.
                      </SheetDescription>
                    </SheetHeader>
                  </SheetContent>
                </Sheet>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline">Tooltip target</Button>
                    </TooltipTrigger>
                    <TooltipContent>Consumer tooltip</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
