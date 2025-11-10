import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
} from "@/components/ui/breadcrumb";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import Image from "next/image";
import { SiteHeader } from "@/components/side-header";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Flowbit AI Dashboard",
  description: "Flowbit AI Dashboard",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable}`}>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <SiteHeader />

            {children}
          </SidebarInset>
        </SidebarProvider>
      </body>
    </html>
  );
}
