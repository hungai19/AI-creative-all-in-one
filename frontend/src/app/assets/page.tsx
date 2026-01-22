"use client";

import React, { useState } from "react";
import { Folder, File, Search, Grid, List as ListIcon, HardDrive, Clock, Filter, MoreVertical, Download } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AssetsPage() {
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    // Mock data for assets
    const assets = [
        { id: 1, name: "Viral_TikTok_Script_01.txt", type: "file", size: "2 KB", date: "2024-03-18", category: "Script" },
        { id: 2, name: "Product_Poster_Final.png", type: "image", size: "1.5 MB", date: "2024-03-17", category: "Image" },
        { id: 3, name: "Shopee_Review_Video.mp4", type: "video", size: "12.4 MB", date: "2024-03-16", category: "Video" },
        { id: 4, name: "Trending_Music_Background.mp3", type: "audio", size: "3.2 MB", date: "2024-03-15", category: "Audio" },
    ];

    return (
        <div className="max-w-6xl mx-auto pb-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">Asset Management</h1>
                    <p className="text-gray-400">Manage your AI creations and synced Google Drive files in one place.</p>
                </div>
                <div className="flex items-center space-x-3">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20">Kết nối Drive</button>
                    <button className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white transition-all"><Clock className="w-5 h-5" /></button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Browser Sidebar */}
                <div className="lg:col-span-3 space-y-4">
                    <div className="p-4 rounded-2xl border border-white/10 bg-white/5 space-y-1">
                        <button className="w-full flex items-center px-4 py-3 rounded-xl bg-white/10 text-white text-sm font-medium">
                            <HardDrive className="w-4 h-4 mr-3 text-blue-400" /> My Assets
                        </button>
                        <button className="w-full flex items-center px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 text-sm font-medium transition-all">
                            <Folder className="w-4 h-4 mr-3" /> Scripts
                        </button>
                        <button className="w-full flex items-center px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 text-sm font-medium transition-all">
                            <Folder className="w-4 h-4 mr-3 text-purple-400" /> Images
                        </button>
                        <button className="w-full flex items-center px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 text-sm font-medium transition-all">
                            <Folder className="w-4 h-4 mr-3 text-pink-400" /> Videos
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="lg:col-span-9 space-y-6">
                    <div className="flex items-center justify-between p-2 bg-white/5 border border-white/10 rounded-2xl">
                        <div className="relative flex-1 max-w-md ml-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input type="text" placeholder="Tìm kiếm tài sản..." className="w-full bg-transparent border-none py-2 pl-10 pr-4 text-sm text-white outline-none" />
                        </div>

                        <div className="flex items-center space-x-1 pr-2">
                            <button onClick={() => setViewMode("grid")} className={cn("p-2 rounded-lg transition-all", viewMode === "grid" ? "bg-white/10 text-white" : "text-gray-500 hover:text-white")}>
                                <Grid className="w-4 h-4" />
                            </button>
                            <button onClick={() => setViewMode("list")} className={cn("p-2 rounded-lg transition-all", viewMode === "list" ? "bg-white/10 text-white" : "text-gray-500 hover:text-white")}>
                                <ListIcon className="w-4 h-4" />
                            </button>
                            <div className="w-px h-4 bg-white/10 mx-2" />
                            <button className="flex items-center text-xs font-bold text-gray-500 px-3 hover:text-white transition-all">
                                <Filter className="w-3 h-3 mr-2" /> Lọc
                            </button>
                        </div>
                    </div>

                    <div className={cn("grid gap-4", viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1")}>
                        {assets.map((file) => (
                            <div key={file.id} className={cn(
                                "group bg-black/40 border border-white/10 rounded-2xl hover:border-yellow-500/30 transition-all overflow-hidden",
                                viewMode === "grid" ? "p-4" : "flex items-center p-3 px-5"
                            )}>
                                {viewMode === "grid" ? (
                                    <>
                                        <div className="aspect-square rounded-xl bg-white/5 border border-white/5 flex items-center justify-center mb-4 transition-all group-hover:bg-white/[0.07]">
                                            {file.type === "image" ? <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200" className="w-full h-full object-cover rounded-xl" /> :
                                                <File className={cn("w-12 h-12", file.type === "video" ? "text-pink-500" : file.type === "audio" ? "text-green-500" : "text-blue-500")} />}
                                        </div>
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-white truncate">{file.name}</p>
                                                <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">{file.category} • {file.size}</p>
                                            </div>
                                            <button className="text-gray-600 hover:text-white transition-all"><MoreVertical className="w-4 h-4" /></button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mr-4">
                                            <File className="w-5 h-5 text-blue-400" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-bold text-white truncate">{file.name}</p>
                                        </div>
                                        <div className="hidden md:block w-32 text-xs text-gray-500">{file.category}</div>
                                        <div className="hidden md:block w-24 text-xs text-gray-500">{file.size}</div>
                                        <div className="flex items-center ml-4 space-x-3">
                                            <button className="text-gray-500 hover:text-white transition-all"><Download className="w-4 h-4" /></button>
                                            <button className="text-gray-500 hover:text-white transition-all"><MoreVertical className="w-4 h-4" /></button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
