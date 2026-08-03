"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  Code2,
  Layers,
  Zap,
  SlidersHorizontal,
  Bell,
} from "lucide-react";

import { PageContainer } from "@/components/layout/page-container";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Combobox } from "@/components/ui/combobox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function Testbed() {
  const [comboboxVal, setComboboxVal] = useState("linear");
  const [switchVal, setSwitchVal] = useState(true);
  const [radioVal, setRadioVal] = useState("option-1");
  const [dialogOpen, setDialogOpen] = useState(false);

  const sampleComboboxOptions = [
    { value: "linear", label: "Linear Architecture Pattern" },
    { value: "vercel", label: "Vercel Edge Platform" },
    { value: "stripe", label: "Stripe Billing Primitive" },
    { value: "sonara", label: "Sonara Core Engine" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header Bar */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="hidden sm:inline-flex gap-1.5 font-mono text-xs py-1">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
              Phase 0 Complete
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Page Content */}
      <PageContainer
        title="Sonara Architecture & Design System Platform"
        description="Phase 0 Engineering Foundation testbed. Every architectural primitive, token, layout shell, and component is registered and ready for feature modules."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.info("TanStack Query provider active and ready.")}
            >
              Test Query Provider
            </Button>
            <Button
              size="sm"
              className="gap-2"
              onClick={() => toast.success("Toast Provider system initialized successfully!")}
            >
              <Zap className="h-4 w-4" />
              Trigger Toast
            </Button>
          </div>
        }
      >
        {/* Foundation Status Alert */}
        <Alert variant="default" className="bg-card border-primary/20">
          <CheckCircle2 className="h-5 w-5 text-primary" />
          <AlertTitle className="font-bold text-foreground">
            Production Engineering Foundation Initialized
          </AlertTitle>
          <AlertDescription className="text-muted-foreground text-sm mt-1">
            Built strictly adhering to KISS, DRY, SOLID, composition first, and semantic token design. Ready for long-term SaaS development.
          </AlertDescription>
        </Alert>

        {/* Foundation Showcase Tabs */}
        <Tabs defaultValue="primitives" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 max-w-2xl mb-6">
            <TabsTrigger value="primitives" className="gap-2">
              <Layers className="h-4 w-4" />
              UI Primitives
            </TabsTrigger>
            <TabsTrigger value="forms" className="gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              Form Elements
            </TabsTrigger>
            <TabsTrigger value="overlays" className="gap-2">
              <Bell className="h-4 w-4" />
              Overlays & Modals
            </TabsTrigger>
            <TabsTrigger value="tokens" className="gap-2">
              <Code2 className="h-4 w-4" />
              Semantic Tokens
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: UI PRIMITIVES */}
          <TabsContent value="primitives" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Buttons Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Button Variants</CardTitle>
                  <CardDescription>CVA styled button primitives</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2.5">
                  <Button variant="default" size="sm">Primary</Button>
                  <Button variant="secondary" size="sm">Secondary</Button>
                  <Button variant="outline" size="sm">Outline</Button>
                  <Button variant="ghost" size="sm">Ghost</Button>
                  <Button variant="destructive" size="sm">Destructive</Button>
                  <Button variant="success" size="sm">Success</Button>
                  <Button variant="warning" size="sm">Warning</Button>
                  <Button variant="default" size="sm" isLoading>Loading</Button>
                </CardContent>
              </Card>

              {/* Badges Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Badge Tokens</CardTitle>
                  <CardDescription>Status indicators and tags</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  <Badge variant="default">Primary</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="success">Success</Badge>
                  <Badge variant="warning">Warning</Badge>
                  <Badge variant="destructive">Destructive</Badge>
                  <Badge variant="outline">Outline Tag</Badge>
                </CardContent>
              </Card>

              {/* Avatars Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Avatar Component</CardTitle>
                  <CardDescription>User and team representations</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop" />
                    <AvatarFallback>SN</AvatarFallback>
                  </Avatar>
                  <Avatar className="border-2 border-primary">
                    <AvatarFallback className="bg-primary/10 text-primary font-bold">PA</AvatarFallback>
                  </Avatar>
                  <Avatar>
                    <AvatarFallback>AI</AvatarFallback>
                  </Avatar>
                </CardContent>
              </Card>
            </div>

            {/* Table & Empty State Demo */}
            <Card>
              <CardHeader>
                <CardTitle>Registered System Modules (Data Table Primitive)</CardTitle>
                <CardDescription>Clean data table rendering with custom semantic styling</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Module Stack</TableHead>
                      <TableHead>Architecture Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Version</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-semibold">Next.js App Router</TableCell>
                      <TableCell>Core Framework & SSR/RSC</TableCell>
                      <TableCell><Badge variant="success">Production Ready</Badge></TableCell>
                      <TableCell className="text-right font-mono">15.1.7</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">Tailwind CSS</TableCell>
                      <TableCell>Engineered Styling & Design Tokens</TableCell>
                      <TableCell><Badge variant="success">Production Ready</Badge></TableCell>
                      <TableCell className="text-right font-mono">v4.0.9</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">TanStack Query</TableCell>
                      <TableCell>Async State & Caching Engine</TableCell>
                      <TableCell><Badge variant="success">Production Ready</Badge></TableCell>
                      <TableCell className="text-right font-mono">v5.66.11</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">Shadcn UI Primitives</TableCell>
                      <TableCell>Accessible Headless UI Primitives</TableCell>
                      <TableCell><Badge variant="success">Production Ready</Badge></TableCell>
                      <TableCell className="text-right font-mono">Radix 1.1</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Skeletons & Empty State Demo */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Skeleton Animation Primitive</CardTitle>
                  <CardDescription>Pulsing skeleton loader layout</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                  <Skeleton className="h-24 w-full rounded-lg" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Empty State Primitive</CardTitle>
                  <CardDescription>Zero-state display layout</CardDescription>
                </CardHeader>
                <CardContent>
                  <EmptyState
                    title="No business data loaded"
                    description="Phase 0 is focused purely on foundation engineering setup."
                    action={<Button size="sm" variant="outline">Initialize Module</Button>}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: FORM ELEMENTS */}
          <TabsContent value="forms" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Form Components Library</CardTitle>
                <CardDescription>Inputs, selects, comboboxes, switches, and radio groups</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Text Input</label>
                  <Input placeholder="Enter workspace title..." />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Dropdown</label>
                  <Select defaultValue="dark">
                    <SelectTrigger>
                      <SelectValue placeholder="Theme Preference" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dark">Dark Theme (Default)</SelectItem>
                      <SelectItem value="light">Light Theme</SelectItem>
                      <SelectItem value="system">System Preference</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Searchable Combobox</label>
                  <Combobox
                    options={sampleComboboxOptions}
                    value={comboboxVal}
                    onSelect={setComboboxVal}
                    placeholder="Search architecture..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Textarea</label>
                  <Textarea placeholder="Provide architectural rationale..." />
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <label className="text-sm font-medium">Real-time Telemetry</label>
                    <p className="text-xs text-muted-foreground">Enable automated performance metrics</p>
                  </div>
                  <Switch checked={switchVal} onCheckedChange={setSwitchVal} />
                </div>

                <div className="space-y-2 rounded-lg border p-4">
                  <label className="text-sm font-medium">Radio Group Selection</label>
                  <RadioGroup value={radioVal} onValueChange={setRadioVal} className="mt-2 space-y-1">
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="option-1" id="r1" />
                      <label htmlFor="r1" className="text-sm">Edge Function Rendering</label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="option-2" id="r2" />
                      <label htmlFor="r2" className="text-sm">Server Side Generation</label>
                    </div>
                  </RadioGroup>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: OVERLAYS & MODALS */}
          <TabsContent value="overlays" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Overlay Primitives</CardTitle>
                <CardDescription>Dialogs, Drawers/Sheets, Dropdown Menus, Popovers & Tooltips</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-4">
                {/* Dialog Trigger */}
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="default">Open Modal Dialog</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Sonara Architectural Modal</DialogTitle>
                      <DialogDescription>
                        Accessible modal component powered by Radix Dialog primitives.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 text-sm text-muted-foreground">
                      This component supports focus trapping, aria standards, and dark mode design tokens.
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                      <Button onClick={() => { setDialogOpen(false); toast.success("Action confirmed"); }}>
                        Confirm Rationale
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* Drawer Trigger */}
                <Drawer>
                  <DrawerTrigger asChild>
                    <Button variant="secondary">Open Side Drawer</Button>
                  </DrawerTrigger>
                  <DrawerContent side="right">
                    <DrawerHeader>
                      <DrawerTitle>System Side Drawer</DrawerTitle>
                      <DrawerDescription>Drawer sheet primitive for inspector panels</DrawerDescription>
                    </DrawerHeader>
                    <div className="p-4 space-y-4 text-sm">
                      <p className="text-muted-foreground">
                        Used for inspector panels, media settings, or detailed parameter adjustments.
                      </p>
                    </div>
                  </DrawerContent>
                </Drawer>

                {/* Popover */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline">Trigger Popover</Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-2">
                      <h4 className="font-medium leading-none text-sm">Popover Content</h4>
                      <p className="text-xs text-muted-foreground">
                        Custom popover panel for contextual actions or information cards.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>

                {/* Tooltip */}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost">Hover for Tooltip</Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Design token tooltip</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                {/* Dropdown Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">Action Menu</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel className="font-semibold">Options</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => toast("Exporting data...")}>
                      Export Configuration
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => toast("Duplicating layout...")}>
                      Duplicate Schema
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: SEMANTIC TOKENS */}
          <TabsContent value="tokens" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Sonara Registered Color Tokens</CardTitle>
                <CardDescription>Semantic CSS variable palette inheriting Light & Dark themes</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 font-mono text-xs">
                <div className="p-4 rounded-lg bg-background border text-foreground flex flex-col justify-between h-24">
                  <span className="font-semibold">background</span>
                </div>
                <div className="p-4 rounded-lg bg-card border text-card-foreground flex flex-col justify-between h-24">
                  <span className="font-semibold">card</span>
                </div>
                <div className="p-4 rounded-lg bg-primary text-primary-foreground flex flex-col justify-between h-24">
                  <span className="font-semibold">primary</span>
                </div>
                <div className="p-4 rounded-lg bg-secondary text-secondary-foreground flex flex-col justify-between h-24">
                  <span className="font-semibold">secondary</span>
                </div>
                <div className="p-4 rounded-lg bg-muted text-muted-foreground flex flex-col justify-between h-24">
                  <span className="font-semibold">muted</span>
                </div>
                <div className="p-4 rounded-lg bg-accent text-accent-foreground flex flex-col justify-between h-24">
                  <span className="font-semibold">accent</span>
                </div>
                <div className="p-4 rounded-lg bg-destructive text-destructive-foreground flex flex-col justify-between h-24">
                  <span className="font-semibold">destructive</span>
                </div>
                <div className="p-4 rounded-lg bg-success text-success-foreground flex flex-col justify-between h-24">
                  <span className="font-semibold">success</span>
                </div>
                <div className="p-4 rounded-lg bg-warning text-warning-foreground flex flex-col justify-between h-24">
                  <span className="font-semibold">warning</span>
                </div>
                <div className="p-4 rounded-lg bg-sidebar text-sidebar-foreground border flex flex-col justify-between h-24">
                  <span className="font-semibold">sidebar</span>
                </div>
                <div className="p-4 rounded-lg bg-chart-1 text-white flex flex-col justify-between h-24">
                  <span className="font-semibold">chart-1</span>
                </div>
                <div className="p-4 rounded-lg bg-chart-2 text-white flex flex-col justify-between h-24">
                  <span className="font-semibold">chart-2</span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </PageContainer>
    </div>
  );
}
