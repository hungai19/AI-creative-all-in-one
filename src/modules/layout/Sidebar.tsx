"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Search,
    PenTool,
    Database,
    Calendar,
    Settings,
    LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/modules/auth/AuthContext";

const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/" },
    { name: "Research", icon: Search, href: "/research" },
    { name: "AI Studio", icon: PenTool, href: "/generation" },
    { name: "Assets", icon: Database, href: "/assets" },
    { name: "Scheduler", icon: Calendar, href: "/automation" },
];

export const Sidebar = () => {
    const pathname = usePathname();
    const { logout } = useAuth();

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/10 bg-black transition-transform">
            <div className="flex h-full flex-col px-3 py-4">
                <div className="mb-10 flex items-center px-4">
                    <span className="text-xl font-bold tracking-tight text-white">AI HUB</span>
                </div>

                <nav className="flex-1 space-y-1">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-blue-600/10 text-blue-500"
                                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                                )}
                            >
                                <item.icon className="mr-3 h-5 w-5" />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto border-t border-white/10 pt-4">
                    <Link
                        href="/settings"
                        className={cn(
                            "mb-1 flex items-center rounded-lg px-4 py-3 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white",
                            pathname === "/settings" && "bg-white/5 text-white"
                        )}
                    >
                        <Settings className="mr-3 h-5 w-5" />
                        Settings
                    </Link>
                    <button
                        onClick={logout}
                        className="flex w-full items-center rounded-lg px-4 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-500"
                    >
                        <LogOut className="mr-3 h-5 w-5" />
                        Logout
                    </button>
                </div>
            </div>
        </aside>
    );
};
