"use client";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuItem,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
// Using demo session in MVP; avoid importing next-auth on client to simplify
import { useEffect, useState } from "react";
import { LogOut, User } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import { ThemeToggle } from "@/provider/theme-provider";
import { Skeleton } from "../ui/skeleton";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
export function getInitials(name: string): string {
  // Split the name by spaces to get individual words
  const words = name.split(" ");
  // Map over the words array, extracting the first letter of each word and converting it to uppercase
  const initials = words.map((word) => word.charAt(0).toUpperCase());
  // Join the initials into a single string
  return initials.join("");
}

export function UserAvatar() {
  const [name, setName] = useState("Demo User");
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    // Try to read a demo session if provided, otherwise use defaults
    try {
      const s = (window as any).__DEMO_SESSION__;
      if (s?.user) {
        setName(s.user.name ?? name);
        setImage(s.user.image ?? null);
      }
    } catch (e) {
      /* ignore */
    }
  }, []);

  return (
    <Avatar className="h-10 w-10">
      <AvatarImage src={image ?? ""} />
      <AvatarFallback>{getInitials(name ?? "")}</AvatarFallback>
    </Avatar>
  );
}

export function UserDetail() {
  const [user, setUser] = useState({ name: "Demo User", email: "demo@example.com" });

  useEffect(() => {
    try {
      const s = (window as any).__DEMO_SESSION__;
      if (s?.user) setUser({ name: s.user.name ?? user.name, email: s.user.email ?? user.email });
    } catch (e) {
      /* ignore */
    }
  }, []);

  return (
    <div className="max-w-max overflow-hidden">
      <div className="max-w-full text-ellipsis px-2 py-1.5">
        <p className="text-ellipsis text-start text-sm font-medium leading-none">{user.name}</p>
        <p className="mt-1 text-ellipsis text-xs leading-none text-muted-foreground">{user.email}</p>
      </div>
    </div>
  );
}

export default function SideBarDropdown({
  shouldViewFullName = false,
  side,
  align,
}: {
  shouldViewFullName?: boolean;
  side?: "top";
  align?: "start";
}) {
  const userId = "demo-user";
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="flex max-w-full cursor-pointer items-center overflow-hidden rounded-md hover:bg-input">
          <UserAvatar />
          {shouldViewFullName && <UserDetail />}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align ?? "end"}
        side={side ?? "right"}
        sideOffset={5}
        alignOffset={5}
        className="w-60"
      >
        <UserDetail />
        <DropdownMenuSeparator />

        <DropdownMenuGroup className="flex flex-col gap-2 p-1">
          <DropdownMenuItem asChild>
            <ThemeToggle />
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />

        <DropdownMenuGroup className="flex flex-col gap-2">
          <DropdownMenuItem asChild>
            <Button variant="outline" className="w-full">
              <Link
                href={userId ? `/user/${userId}` : ""}
                className="flex h-full w-full items-center justify-center p-2"
              >
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </Link>
            </Button>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Button
              variant={isLoggingOut ? "outlineLoading" : "outline"}
              className="w-full"
              disabled={isLoggingOut}
              onClick={async () => {
                setIsLoggingOut(true);
                // clear cookies and redirect to home in demo
                document.cookie.split(";").forEach((cookie) => {
                  const [name] = cookie.split("=");
                  if (name) {
                    document.cookie = `${name.trim()}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
                  }
                });
                window.location.href = "/presentation";
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </Button>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
