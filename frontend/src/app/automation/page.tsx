"use client";

import React, { useState } from "react";
import { Calendar, Plus, Clock, Tiktok, CheckCircle, AlertCircle, MoreHorizontal, ChevronLeft, ChevronRight, Video } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SchedulerPage() {
    const [activeView, setActiveView] = useState<"calendar" | "list">("calendar");

    // Mock schedule data
    const schedule = [
        { id: 1, title: "Morning Tech News", time: "09:00 AM", date: "Jan 19", status: "posted", type: "video" },
        { id: 2, title: "Coding Tips Pt. 1", time: "01:30 PM", date: "Jan 20", status: "pending", type: "video" },
        { id: 3, title: "Unboxing Keyboard", time: "07:00 PM", date: "Jan 21", status: "pending", type: "video" },
    ];

    return (
        <div className="max-w-6xl mx-auto pb-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-pink-400 to-red-500 bg-clip-text text-transparent">Social Scheduler</h1>
                    <p className="text-gray-400">Plan and automate your TikTok content calendar with ease.</p>
                </div>
                <button className="flex items-center px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-bold shadow-lg shadow-red-500/20 transition-all active:scale-95">
                    <Plus className="w-5 h-5 mr-2" /> Lịch đăng mới
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Calendar View */}
                <div className="lg:col-span-8">
                    <div className="p-8 rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-md">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center space-x-4">
                                <h2 className="text-xl font-bold">January 2026</h2>
                                <div className="flex space-x-1">
                                    <button className="p-1.5 hover:bg-white/5 rounded-lg transition-all"><ChevronLeft className="w-4 h-4" /></button>
                                    <button className="p-1.5 hover:bg-white/5 rounded-lg transition-all"><ChevronRight className="w-4 h-4" /></button>
                                </div>
                            </div>
                            <div className="flex p-1 bg-black/40 border border-white/10 rounded-xl">
                                <button onClick={() => setActiveView("calendar")} className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", activeView === "calendar" ? "bg-white/10 text-white" : "text-gray-500 hover:text-white")}>Lịch</button>
                                <button onClick={() => setActiveView("list")} className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", activeView === "list" ? "bg-white/10 text-white" : "text-gray-500 hover:text-white")}>Danh sách</button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 gap-4 mb-4">
                            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                                <div key={day} className="text-center text-[10px] font-bold uppercase tracking-widest text-gray-600">{day}</div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-4">
                            {Array.from({ length: 31 }).map((_, i) => {
                                const hasEvent = [19, 20, 21].includes(i + 1);
                                return (
                                    <div key={i} className={cn(
                                        "aspect-square rounded-2xl border transition-all flex flex-col p-2",
                                        hasEvent ? "border-red-500/50 bg-red-500/5 cursor-pointer hover:bg-red-500/10" : "border-white/5 bg-black/20 hover:border-white/20",
                                        i + 1 === 19 && "ring-2 ring-red-500 ring-offset-4 ring-offset-black"
                                    )}>
                                        <span className={cn("text-xs font-bold", hasEvent ? "text-red-400" : "text-gray-700")}>{i + 1}</span>
                                        {hasEvent && (
                                            <div className="mt-auto flex justify-center">
                                                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Queue / Info */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="p-6 rounded-3xl border border-white/10 bg-white/5">
                        <h2 className="text-lg font-bold mb-6 flex items-center">
                            <Clock className="w-5 h-5 mr-3 text-red-500" /> Hàng chờ (Queue)
                        </h2>
                        <div className="space-y-4">
                            {schedule.map(item => (
                                <div key={item.id} className="flex items-center p-4 rounded-2xl bg-black/40 border border-white/5 hover:border-white/10 transition-all">
                                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mr-4", item.status === "posted" ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500")}>
                                        {item.status === "posted" ? <CheckCircle className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-white truncate">{item.title}</p>
                                        <p className="text-[10px] text-gray-500 mt-0.5">{item.date} • {item.time}</p>
                                    </div>
                                    <button className="text-gray-600 hover:text-white"><MoreHorizontal className="w-4 h-4" /></button>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-3 border border-dashed border-white/10 text-gray-500 text-xs font-bold rounded-2xl hover:border-white/20 hover:text-white transition-all">
                            Xem tất cả nội dung đã lên lịch
                        </button>
                    </div>

                    <div className="p-6 rounded-3xl border border-white/10 bg-gradient-to-br from-red-600/10 to-transparent">
                        <h3 className="font-bold flex items-center text-sm mb-3 text-red-400">
                            <AlertCircle className="w-4 h-4 mr-2" /> TikTok Connection
                        </h3>
                        <p className="text-xs text-gray-400 leading-relaxed">
                            Tài khoản TikTok của bạn đã được kết nối thành công. 2 video tiếp theo sẽ được đăng tự động theo lịch.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
