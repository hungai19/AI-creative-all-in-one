"use client";

import React from "react";
import { useAuth } from "@/modules/auth/AuthContext";
import { TrendingUp, PenTool, Database, Calendar, Rocket, Sparkles, Youtube, MessageCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Dashboard() {
    const { user, loginWithGoogle } = useAuth();

    return (
        <div className="max-w-6xl mx-auto space-y-12 pb-20">
            {/* Welcome Section */}
            <div className="relative p-12 rounded-[56px] overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl group">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-green-500/10 rounded-full blur-[120px] group-hover:bg-green-500/20 transition-all duration-1000" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] group-hover:bg-blue-500/20 transition-all duration-1000" />

                <div className="relative space-y-6">
                    <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-blue-400">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span className="uppercase tracking-widest">AI Creative Hub v1.0</span>
                    </div>

                    <h1 className="text-6xl font-black text-white leading-[1.1] tracking-tight">
                        Biến ý tưởng thành<br />
                        <span className="bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">Nội dung Triệu Views</span>
                    </h1>

                    <p className="text-gray-400 text-lg max-w-xl leading-relaxed">
                        {user
                            ? `Chào mừng bạn trở lại, ${user.user_metadata?.full_name || 'Creator'}! Hãy bắt đầu nghiên cứu xu hướng và tạo nội dung ngay hôm nay.`
                            : "Nền tảng tất cả trong một giúp bạn nghiên cứu xu hướng, tạo kịch bản, sản xuất video AI và đăng bài tự động trên nhiều nền tảng."}
                    </p>

                    {!user && (
                        <button
                            onClick={loginWithGoogle}
                            className="group flex items-center space-x-3 bg-white text-black px-8 py-4 rounded-2xl font-black text-lg shadow-2xl shadow-white/10 hover:scale-[1.02] active:scale-95 transition-all"
                        >
                            <span>Bắt đầu miễn phí</span>
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>
                    )}
                </div>
            </div>

            {/* Quick Access Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    {
                        title: "Nghiên cứu Trend",
                        desc: "YouTube, TikTok, Shopee",
                        icon: TrendingUp,
                        href: "/research",
                        color: "text-green-400",
                        bg: "bg-green-400/10"
                    },
                    {
                        title: "AI Studio",
                        desc: "Tạo kịch bản, ảnh & video",
                        icon: PenTool,
                        href: "/generation",
                        color: "text-blue-400",
                        bg: "bg-blue-400/10"
                    },
                    {
                        title: "Quản lý Assets",
                        desc: "Google Drive, Lịch sử",
                        icon: Database,
                        href: "/assets",
                        color: "text-purple-400",
                        bg: "bg-purple-400/10"
                    },
                    {
                        title: "Lên lịch đăng",
                        desc: "Tự động hóa TikTok",
                        icon: Calendar,
                        href: "/automation",
                        color: "text-orange-400",
                        bg: "bg-orange-400/10"
                    },
                ].map((card) => (
                    <Link
                        key={card.title}
                        href={user ? card.href : "/login"}
                        className="group p-8 rounded-[40px] border border-white/10 bg-white/5 hover:border-white/20 transition-all hover:-translate-y-2"
                    >
                        <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner", card.bg, card.color)}>
                            <card.icon className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{card.title}</h3>
                        <p className="text-sm text-gray-500 mb-6">{card.desc}</p>
                        <div className="flex items-center text-xs font-bold text-white/40 group-hover:text-white transition-colors">
                            <span>EXPLORE</span>
                            <ArrowRight className="w-3.5 h-3.5 ml-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
