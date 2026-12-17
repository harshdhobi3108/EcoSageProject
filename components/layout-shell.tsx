
"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export function LayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isAuthPage =
    pathname === "/sign-in" ||
    pathname.startsWith("/sign-in/") ||
    pathname === "/sign-up" ||
    pathname.startsWith("/sign-up/");

  return (
    <div className="flex min-h-screen flex-col">
      {!isAuthPage && <Header />}

      <main className="flex-1">{children}</main>

      {!isAuthPage && <Footer />}
    </div>
  );
}
