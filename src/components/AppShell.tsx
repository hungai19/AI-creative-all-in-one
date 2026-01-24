"use client";

import React from "react";
import { useAuth } from "@/modules/auth/AuthContext";
import { Sidebar } from "@/modules/layout/Sidebar";
import { usePathname } from "next/navigation";
import { LogIn, User as UserIcon } from "lucide-react";
import Link from "next/link";

export const AppShell = ({ children }: { children: React.ReactNode }) => {
    const { user, loading, loginWithGoogle, logout } = useAuth();
    const pathname = usePathname();

    // Show loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-green-500/30 border-t-green-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    const isLoginPage = pathname === "/login";

    return (
        <div className="min-h-screen bg-black flex flex-col">
            {/* Top Navbar for Login/User State */}
            {!isLoginPage && (
                <header className="fixed top-0 right-0 left-0 h-16 z-50 flex items-center justify-end px-8 pointer-events-none">
                    <div className="pointer-events-auto">
                        {user ? (
                            <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-md border border-white/10 p-1.5 pr-4 rounded-full">
                                <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-purple-500 to-blue-500">
                                    {user.user_metadata?.avatar_url ? (
                                        <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                                            {user.email?.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                <span className="text-white text-xs font-bold hidden md:inline-block">
                                    {user.user_metadata?.full_name || user.email}
                                </span>
                                <button
                                    onClick={logout}
                                    className="p-1 px-3 text-[10px] font-bold text-red-400 bg-red-400/10 hover:bg-red-400/20 rounded-full transition-colors"
                                >
                                    Log Out
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={loginWithGoogle}
                                className="flex items-center space-x-2 bg-white text-black px-6 py-2.5 rounded-full font-bold text-sm shadow-xl hover:scale-105 active:scale-95 transition-all"
                            >
                                <LogIn className="w-4 h-4" />
                                <span>Đăng nhập</span>
                            </button>
                        )}
                    </div>
                </header>
            )}

            <div className="flex flex-1">
                {/* Sidebar only for logged in users and not on login page */}
                {user && !isLoginPage && <Sidebar />}

                <main className={cn(
                    "flex-1 transition-all duration-300",
                    user && !isLoginPage ? "ml-64 p-8 pt-20" : "p-8 pt-20"
                )}>
                    {children}
                </main>
            </div>
        </div>
    );
};

// Simple utility since AppShell might not have access to lib
function cn(...classes: any[]) {
    return classes.filter(Boolean).join(" ");
}
