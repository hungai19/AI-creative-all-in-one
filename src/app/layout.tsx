import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "AI Creative All-in-One Hub",
    description: "Research, Create, Manage and Post AI Content",
};

import { AuthProvider } from "@/modules/auth/AuthContext";
import { AppShell } from "@/components/AppShell";

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body className={inter.className}>
                <AuthProvider>
                    <AppShell>
                        {children}
                    </AppShell>
                </AuthProvider>
            </body>
        </html>
    );
}
