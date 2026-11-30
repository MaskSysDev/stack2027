/** biome-ignore-all lint/performance/noJsxPropsBind: This function will be recreated on every render. Pass stable function references as props to avoid unnecessary rerenders. */
/** biome-ignore-all lint/suspicious/noArrayIndexKey: Avoid using the index of an array as key property in an element. */
"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@stack2027/ui/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@stack2027/ui/components/ui/breadcrumb";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@stack2027/ui/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@stack2027/ui/components/ui/dropdown-menu";
import { ScrollArea } from "@stack2027/ui/components/ui/scroll-area";
import { Separator } from "@stack2027/ui/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@stack2027/ui/components/ui/sidebar";
import { cn } from "@stack2027/ui/lib/utils";
import {
  BadgeCheck,
  BarChart3,
  Briefcase,
  ChevronRight,
  ChevronsUpDown,
  ClipboardList,
  Clock3,
  FileText,
  Folder,
  Globe2,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Star,
  User,
  Users,
} from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import {
  type ComponentProps,
  type ComponentType,
  Fragment,
  type SVGProps,
  useState,
} from "react";

const person1 = {
  name: "Jack Walsh",
  firstName: "Jack",
  lastName: "Walsh",
  initials: "JW",
  email: "jack.walsh@example.com",
  username: "jackwalsh",
  role: "Product Designer",
  company: "Cartwright",
  location: "Brisbane, Australia",
  avatar:
    "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp",
};
// Base nav item - used by simple sidebars
interface NavItem {
  // Optional children for submenus (Sidebar3+)
  children?: NavItem[];
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  isActive?: boolean;
  label: string;
}

// Nav group with optional collapsible state
interface NavGroup {
  // Optional: default collapsed state (Sidebar2+)
  defaultOpen?: boolean;
  items: NavItem[];
  title: string;
}

// User data for footer (Sidebar6+)
interface UserData {
  avatar: string;
  email: string;
  name: string;
}

// Complete sidebar data structure
interface SidebarData {
  // Currently active workspace (Sidebar7+)
  activeWorkspace?: string;
  // Footer navigation group (all sidebars)
  footerGroup: NavGroup;
  // Logo/branding (all sidebars)
  logo: {
    src: string;
    alt: string;
    title: string;
    description: string;
  };
  // Main navigation groups (all sidebars)
  navGroups: NavGroup[];
  // User data for user footer (Sidebar6+)
  user?: UserData;
  // Workspaces for switcher (Sidebar7+)
  workspaces?: Array<{
    id: string;
    name: string;
    logo: string;
    plan: string;
  }>;
}

// Shared sidebar data - works with all sidebar variations
const sidebarData: SidebarData = {
  logo: {
    src: "https://cdn.shadcnblocks.com/shadcnblocks/block/logos/shadcnblocks-logo.svg",
    alt: "Shadcnblocks",
    title: "Shadcnblocks",
    description: "Build your app",
  },
  navGroups: [
    {
      title: "Overview",
      defaultOpen: true,
      items: [
        {
          label: "Dashboard",
          icon: LayoutDashboard,
          href: "#",
          isActive: true,
        },
        { label: "Tasks", icon: ClipboardList, href: "#" },
        { label: "Roadmap", icon: BarChart3, href: "#" },
      ],
    },
    {
      title: "Projects",
      defaultOpen: true,
      items: [
        {
          label: "Active Projects",
          icon: Briefcase,
          href: "#",
          children: [
            { label: "Project Alpha", icon: FileText, href: "#" },
            { label: "Project Beta", icon: FileText, href: "#" },
            { label: "Project Gamma", icon: FileText, href: "#" },
          ],
        },
        {
          label: "Archived",
          icon: Folder,
          href: "#",
          children: [
            { label: "2024 Archive", icon: FileText, href: "#" },
            { label: "2023 Archive", icon: FileText, href: "#" },
          ],
        },
      ],
    },
    {
      title: "Team",
      defaultOpen: false,
      items: [
        { label: "Members", icon: Users, href: "#" },
        { label: "Sprints", icon: Clock3, href: "#" },
        { label: "Approvals", icon: BadgeCheck, href: "#" },
        { label: "Reviews", icon: Star, href: "#" },
      ],
    },
    {
      title: "Workspace",
      defaultOpen: false,
      items: [
        { label: "Integrations", icon: Globe2, href: "#" },
        { label: "Automations", icon: Sparkles, href: "#" },
      ],
    },
  ],
  footerGroup: {
    title: "Support",
    items: [
      { label: "Help Center", icon: HelpCircle, href: "#" },
      { label: "Settings", icon: Settings, href: "#" },
    ],
  },
  user: {
    name: person1.name,
    email: person1.email,
    avatar: person1.avatar,
  },
  workspaces: [
    {
      id: "1",
      name: "Shadcnblocks",
      logo: "https://cdn.shadcnblocks.com/shadcnblocks/block/logos/shadcnblocks-logo.svg",
      plan: "Enterprise",
    },
    {
      id: "2",
      name: "Shadcn Templates",
      logo: "https://cdn.shadcnblocks.com/shadcnblocks/block/logos/shadcnblocks-logo.svg",
      plan: "Startup",
    },
    {
      id: "3",
      name: "Shadcn Components",
      logo: "https://cdn.shadcnblocks.com/shadcnblocks/block/logos/shadcnblocks-logo.svg",
      plan: "Free",
    },
  ],
  activeWorkspace: "1",
};

const spring = { type: "spring", bounce: 0.18, duration: 0.45 } as const;

// Shared motion classes for menu buttons: press feedback and the active pill
// rendered by ActivePill instead of the static background.
const buttonMotion =
  "relative isolate overflow-visible transition-[width,height,padding,background-color,color,transform] duration-200 ease-out group-data-[collapsible=icon]:overflow-hidden active:scale-[0.98] data-active:bg-transparent data-active:hover:bg-sidebar-accent/60 motion-reduce:transition-none motion-reduce:active:scale-100";

const ActivePill = () => (
  <motion.span
    className="absolute inset-0 -z-10 rounded-md bg-sidebar-accent shadow-xs ring-1 ring-sidebar-border/60"
    layoutId="sidebar-active-pill"
    transition={spring}
  />
);

const SidebarLogo = ({ logo }: { logo: SidebarData["logo"] }) => (
  <SidebarMenu>
    <SidebarMenuItem>
      <SidebarMenuButton size="lg">
        <div className="flex aspect-square size-8 items-center justify-center rounded-sm bg-primary">
          <img
            alt={logo.alt}
            className="size-6 text-primary-foreground invert dark:invert-0"
            height={24}
            src={logo.src}
            width={24}
          />
        </div>
        <div className="flex flex-col gap-0.5 leading-none">
          <span className="font-medium">{logo.title}</span>
          <span className="text-muted-foreground text-xs">
            {logo.description}
          </span>
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
);

const NavMenuItem = ({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: string;
  onNavigate: (label: string) => void;
}) => {
  const Icon = item.icon;
  const hasChildren = item.children && item.children.length > 0;

  if (!hasChildren) {
    const isActive = active === item.label;
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          className={buttonMotion}
          isActive={isActive}
          render={
            <a
              href={item.href}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(item.label);
              }}
            />
          }
        >
          {isActive && <ActivePill />}
          <Icon className="size-4" />
          <span>{item.label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <Collapsible
      className="group/collapsible"
      defaultOpen
      render={<SidebarMenuItem />}
    >
      <CollapsibleTrigger
        render={<SidebarMenuButton className={buttonMotion} />}
      >
        <Icon className="size-4" />
        <span>{item.label}</span>
        <ChevronRight className="ml-auto size-4 text-muted-foreground transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-[state=open]/collapsible:rotate-90 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
        <SidebarMenuSub>
          {item.children?.map((child, index) => {
            const isActive = active === child.label;
            return (
              <SidebarMenuSubItem
                className="fade-in-0 slide-in-from-left-2 animate-in fill-mode-both duration-300 motion-reduce:animate-none"
                key={child.label}
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <SidebarMenuSubButton
                  className={buttonMotion}
                  isActive={isActive}
                  render={
                    <a
                      href={child.href}
                      onClick={(event) => {
                        event.preventDefault();
                        onNavigate(child.label);
                      }}
                    />
                  }
                >
                  {isActive && <ActivePill />}
                  <span>{child.label}</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            );
          })}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  );
};

const NavUser = ({ user }: { user: UserData }) => {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("");

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                className="transition-[width,height,padding,background-color,transform] duration-200 ease-out active:scale-[0.98] data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground motion-reduce:transition-none"
                size="lg"
              />
            }
          >
            <Avatar className="size-8 rounded-lg">
              <AvatarImage alt={user.name} src={user.avatar} />
              <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{user.name}</span>
              <span className="truncate text-muted-foreground text-xs">
                {user.email}
              </span>
            </div>
            <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg duration-200"
            side="bottom"
            sideOffset={6}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="size-8 rounded-lg">
                  <AvatarImage alt={user.name} src={user.avatar} />
                  <AvatarFallback className="rounded-lg">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-muted-foreground text-xs">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 size-4" />
              Account
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut className="mr-2 size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

const AppSidebar = ({
  active,
  onNavigate,
  ...props
}: ComponentProps<typeof Sidebar> & {
  active: string;
  onNavigate: (label: string) => void;
}) => (
  <Sidebar {...props}>
    <SidebarHeader>
      <SidebarLogo logo={sidebarData.logo} />
    </SidebarHeader>
    <SidebarContent className="overflow-hidden">
      <ScrollArea className="min-h-0 flex-1">
        {sidebarData.navGroups.map((group, groupIndex) => (
          <SidebarGroup
            className="fade-in-0 slide-in-from-left-2 animate-in fill-mode-both duration-500 motion-reduce:animate-none"
            key={group.title}
            style={{ animationDelay: `${groupIndex * 60}ms` }}
          >
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <NavMenuItem
                    active={active}
                    item={item}
                    key={item.label}
                    onNavigate={onNavigate}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </ScrollArea>
    </SidebarContent>
    <SidebarFooter>
      {sidebarData.user ? <NavUser user={sidebarData.user} /> : null}
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
);

// Find the group (and parent item) of the active page for the breadcrumb
const findTrail = (label: string) => {
  for (const group of sidebarData.navGroups) {
    for (const item of group.items) {
      if (item.label === label) {
        return [group.title, item.label];
      }
      const child = item.children?.find((entry) => entry.label === label);
      if (child) {
        return [group.title, item.label, child.label];
      }
    }
  }
  return [label];
};

const initialActive =
  sidebarData.navGroups
    .flatMap((group) => group.items)
    .find((item) => item.isActive)?.label ?? "Dashboard";

interface ApplicationShell1Props {
  className?: string;
}

export function ApplicationShell1({ className }: ApplicationShell1Props) {
  const [active, setActive] = useState(initialActive);
  const trail = findTrail(active);

  return (
    <MotionConfig reducedMotion="user">
      <SidebarProvider className={cn(className)}>
        <AppSidebar active={active} onNavigate={setActive} />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              className="mx-2 hidden md:block"
              orientation="vertical"
            />
            <a className="flex items-center gap-2 md:hidden" href="/#">
              <div className="flex aspect-square size-8 items-center justify-center rounded-sm bg-primary">
                <img
                  alt={sidebarData.logo.alt}
                  className="size-6 text-primary-foreground invert dark:invert-0"
                  height={24}
                  src={sidebarData.logo.src}
                  width={24}
                />
              </div>
              <span className="font-semibold">{sidebarData.logo.title}</span>
            </a>
            <Breadcrumb className="hidden md:block">
              <BreadcrumbList>
                {trail.map((crumb, index) => {
                  const isLast = index === trail.length - 1;
                  return (
                    <Fragment key={`${crumb}-${index}`}>
                      {index > 0 && <BreadcrumbSeparator />}
                      <BreadcrumbItem
                        className="fade-in-0 slide-in-from-bottom-1 animate-in fill-mode-both duration-300 motion-reduce:animate-none"
                        key={isLast ? active : crumb}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        {isLast ? (
                          <BreadcrumbPage>{crumb}</BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink href="#">{crumb}</BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </Fragment>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4">
            <div
              className="fade-in-0 slide-in-from-bottom-2 zoom-in-95 min-h-screen flex-1 animate-in rounded-xl bg-muted/50 fill-mode-both duration-500 ease-out motion-reduce:animate-none md:min-h-min"
              key={active}
            />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </MotionConfig>
  );
}
