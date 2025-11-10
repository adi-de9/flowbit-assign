import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import Image from "next/image";

export function SiteHeader() {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-medium">Documents</h1>
        <div className="ml-auto flex items-center gap-2">
          <div className=" gap-2 items-center mr-2 hidden sm:flex">
            <Image
              src={"/avatar01.png"}
              alt="avatar"
              height={36}
              width={36}
              className="size-9"
            />
            <div className="">
              <p className="font-medium leading-4">Amit Jadhav</p>
              <p className="font-light">Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
