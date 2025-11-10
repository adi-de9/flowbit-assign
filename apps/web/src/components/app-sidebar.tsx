"use client";

import * as React from "react";
import {
  AudioWaveform,
  Bot,
  Command,
  GalleryVerticalEnd,
  SquareTerminal,
} from "lucide-react";

import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useParams, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";

// This is sample data.
const data = {
  user: {
    name: "Buchhaltung",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: AudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: Command,
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "GENERAL",
      icon: SquareTerminal,
      isActive: true,
      items: [
        {
          title: "Dashboard",
          url: "/",
          icon: (
            <svg
              width="17"
              height="17"
              viewBox="0 0 17 17"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15.0417 4.01478L10.2417 0.65645C8.93333 -0.260216 6.925 -0.210216 5.66667 0.764784L1.49167 4.02312C0.658333 4.67312 0 6.00645 0 7.05645V12.8065C0 14.9315 1.725 16.6648 3.85 16.6648H12.8333C14.9583 16.6648 16.6833 14.9398 16.6833 12.8148V7.16478C16.6833 6.03978 15.9583 4.65645 15.0417 4.01478ZM9.96667 14.3315C9.96667 14.3315 8.68346 14.3315 8.3418 14.3315C8.00013 14.3315 6.71667 14.3315 6.71667 14.3315V10.3315C6.71667 10.3315 8.00013 10.3315 8.3418 10.3315C8.68346 10.3315 9.96667 10.3315 9.96667 10.3315V14.3315Z"
                fill="#1B1464"
              />
            </svg>
          ),
        },
        {
          title: "Invoice",
          url: "/invoice",
          icon: (
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3.05834 2.08333V12.0583C3.05834 12.875 3.44168 13.65 4.10001 14.1417L8.44167 17.3917C9.36667 18.0833 10.6417 18.0833 11.5667 17.3917L15.9083 14.1417C16.5667 13.65 16.95 12.875 16.95 12.0583V2.08333H3.05834Z"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeMiterlimit="10"
              />
              <path
                d="M1.66667 2.08333H18.3333"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeMiterlimit="10"
                strokeLinecap="round"
              />
              <path
                d="M6.66667 6.66667H13.3333"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeMiterlimit="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M6.66667 10.8333H13.3333"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeMiterlimit="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ),
        },
        {
          title: "Other files",
          url: "/other-files",
          icon: (
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M14.1667 11.1667V13.6667C14.1667 17 12.8333 18.3333 9.5 18.3333H6.33333C3 18.3333 1.66667 17 1.66667 13.6667V10.5C1.66667 7.16666 3 5.83333 6.33333 5.83333H8.83333"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14.1667 11.1667H11.5C9.5 11.1667 8.83333 10.5 8.83333 8.49999V5.83333L14.1667 11.1667Z"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.66667 1.66667H13"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.83333 4.16667C5.83333 2.78334 6.95 1.66667 8.33333 1.66667H10.5167"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M18.3333 6.66667V11.825C18.3333 13.1167 17.2833 14.1667 15.9917 14.1667"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M18.3333 6.66667H15.8333C13.9583 6.66667 13.3333 6.04167 13.3333 4.16667V1.66667L18.3333 6.66667Z"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ),
        },
        {
          title: "Departments",
          url: "/departments",
          icon: (
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g clipPath="url(#clip0_2607_285)">
                <path
                  d="M16.6667 11.9042L17.9167 12.6083C18.0449 12.681 18.1516 12.7864 18.2258 12.9138C18.3 13.0411 18.3391 13.1859 18.3391 13.3333C18.3391 13.4807 18.3 13.6255 18.2258 13.7529C18.1516 13.8802 18.0449 13.9856 17.9167 14.0583L10.8333 18.1167C10.58 18.2629 10.2926 18.34 10 18.34C9.70744 18.34 9.42003 18.2629 9.16667 18.1167L2.08333 14.0583C1.95509 13.9856 1.84841 13.8802 1.7742 13.7529C1.69998 13.6255 1.66088 13.4807 1.66088 13.3333C1.66088 13.1859 1.69998 13.0411 1.7742 12.9138C1.84841 12.7864 1.95509 12.681 2.08333 12.6083L3.33333 11.9042M10.8333 11.45C10.58 11.5963 10.2926 11.6733 10 11.6733C9.70744 11.6733 9.42003 11.5963 9.16667 11.45L2.08333 7.39166C1.95509 7.31898 1.84841 7.21358 1.7742 7.08621C1.69998 6.95884 1.66088 6.81407 1.66088 6.66666C1.66088 6.51925 1.69998 6.37447 1.7742 6.24711C1.84841 6.11974 1.95509 6.01434 2.08333 5.94166L9.16667 1.88333C9.42003 1.73704 9.70744 1.66003 10 1.66003C10.2926 1.66003 10.58 1.73704 10.8333 1.88333L17.9167 5.94166C18.0449 6.01434 18.1516 6.11974 18.2258 6.24711C18.3 6.37447 18.3391 6.51925 18.3391 6.66666C18.3391 6.81407 18.3 6.95884 18.2258 7.08621C18.1516 7.21358 18.0449 7.31898 17.9167 7.39166L10.8333 11.45Z"
                  stroke="#64748B"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <defs>
                <clipPath id="clip0_2607_285">
                  <rect width="20" height="20" fill="white" />
                </clipPath>
              </defs>
            </svg>
          ),
        },
        {
          title: "Users",
          url: "/users",
          icon: (
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15.1167 18.0167C14.3833 18.2333 13.5167 18.3333 12.5 18.3333H7.5C6.48333 18.3333 5.61667 18.2333 4.88333 18.0167C5.06667 15.85 7.29167 14.1416 10 14.1416C12.7083 14.1416 14.9333 15.85 15.1167 18.0167Z"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12.5 1.66666H7.5C3.33333 1.66666 1.66667 3.33332 1.66667 7.49999V12.5C1.66667 15.65 2.61667 17.375 4.88333 18.0167C5.06667 15.85 7.29167 14.1416 10 14.1416C12.7083 14.1416 14.9333 15.85 15.1167 18.0167C17.3833 17.375 18.3333 15.65 18.3333 12.5V7.49999C18.3333 3.33332 16.6667 1.66666 12.5 1.66666ZM10 11.8083C8.35 11.8083 7.01666 10.4667 7.01666 8.81667C7.01666 7.16667 8.35 5.83332 10 5.83332C11.65 5.83332 12.9833 7.16667 12.9833 8.81667C12.9833 10.4667 11.65 11.8083 10 11.8083Z"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12.9833 8.81669C12.9833 10.4667 11.65 11.8083 10 11.8083C8.35 11.8083 7.01666 10.4667 7.01666 8.81669C7.01666 7.16669 8.35 5.83334 10 5.83334C11.65 5.83334 12.9833 7.16669 12.9833 8.81669Z"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ),
        },
        {
          title: "Setting",
          url: "/setting",
          icon: (
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2.5 7.59166V12.4C2.5 14.1667 2.5 14.1667 4.16667 15.2917L8.75 17.9417C9.44167 18.3417 10.5667 18.3417 11.25 17.9417L15.8333 15.2917C17.5 14.1667 17.5 14.1667 17.5 12.4083V7.59166C17.5 5.83333 17.5 5.83333 15.8333 4.70833L11.25 2.05833C10.5667 1.65833 9.44167 1.65833 8.75 2.05833L4.16667 4.70833C2.5 5.83333 2.5 5.83333 2.5 7.59166Z"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10C12.5 8.61929 11.3807 7.5 10 7.5C8.61929 7.5 7.5 8.61929 7.5 10C7.5 11.3807 8.61929 12.5 10 12.5Z"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ),
        },
        {
          title: "Chat With Ai",
          url: "/chat-with-ai",
          icon: Bot,
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {data.navMain.map((section) => (
              <SidebarMenuItem key={section.title}>
                <p className="font-medium mx-2.5">{section.title}</p>

                {section.items?.length ? (
                  <SidebarMenuSub>
                    {section.items.map((item) => (
                      <SidebarMenuSubItem
                        key={item.title}
                        className={cn(
                          "flex items-center gap-x-2 px-3 py-3 rounded-xs",
                          pathname === item.url && "bg-navy-60"
                        )}
                      >
                        {item.url === "/chat-with-ai" ? (
                          <Bot
                            aria-hidden
                            className="size-6 shrink-0 text-slate-500"
                          />
                        ) : React.isValidElement(item.icon) ? (
                          item.icon
                        ) : null}

                        {/* --- LINK --- */}
                        <Link href={item.url}>{item.title}</Link>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                ) : null}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="flex items-center py-6">
        <Image
          src={"/companylogo.png"}
          alt="companylogo.png"
          height={20}
          width={128}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
