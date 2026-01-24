"use client";

import React, { useState, useEffect } from "react";
import {
    Search, TrendingUp, Download, Link as LinkIcon, ExternalLink,
    Play, ShoppingCart, Video, MessageSquare, Lightbulb, Youtube,
    Facebook, MessageCircle, Sparkles, Filter, Calendar, Languages,
    LayoutGrid, List as ListIcon, ThumbsUp, MessageCircle as CommentIcon,
    Clock, BarChart3, ChevronRight, RefreshCcw, Tag
} from "lucide-react";
import { cn } from "@/lib/utils";

type CategoryType = "video" | "product" | "forum";
type PlatformType = "youtube" | "tiktok" | "facebook" | "shopee" | "reddit" | "fanpage";
type ViewMode = "grid" | "list";

const BASE_API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://127.0.0.1:8000';

export default function ResearchPage() {
    const [activeCategory, setActiveCategory] = useState<CategoryType>("video");
    const [activePlatform, setActivePlatform] = useState<PlatformType>("youtube");
    const [url, setUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<any[] | null>(null);
    const [viewMode, setViewMode] = useState<ViewMode>("grid");

    // Discovery States
    const [selectedNiche, setSelectedNiche] = useState<string | null>(null);
    const [discoveredKeywords, setDiscoveredKeywords] = useState<string[]>([]);
    const [isDiscovering, setIsDiscovering] = useState(false);

    // Filters
    const [lang, setLang] = useState<string>("all");
    const [period, setPeriod] = useState<string>("week");
    const [duration, setDuration] = useState("any"); // 'any', 'short', 'medium', 'long'

    const handleBridgeToStudio = (video: any) => {
        // Instant open to avoid popup blockers
        const params = new URLSearchParams({
            video_id: video.id,
            title: video.title,
            url: video.url
        });
        window.open(`/generation?${params.toString()}`, "_blank");
    };

    const niches = [
        { label: "Sức khỏe", query: "Sức khỏe & Wellness" },
        { label: "Tài chính", query: "Tài chính & Đầu tư" },
        { label: "Công nghệ", query: "Công nghệ & AI" },
        { label: "Kinh doanh", query: "Kinh doanh Online & Affiliate" },
        { label: "Lịch sử", query: "Lịch sử & Bí ẩn thế giới" },
    ];

    const categories = [
        { id: "video", label: "Xu hướng Video", icon: Video, color: "text-blue-400" },
        { id: "product", label: "Xu hướng Sản phẩm", icon: ShoppingCart, color: "text-orange-400" },
        { id: "forum", label: "Vấn đề & Ý tưởng SaaS", icon: Lightbulb, color: "text-purple-400" },
    ];

    const platforms: Record<CategoryType, { id: PlatformType; label: string; icon: any }[]> = {
        video: [
            { id: "youtube", label: "YouTube", icon: Youtube },
            { id: "tiktok", label: "TikTok", icon: MessageCircle },
            { id: "facebook", label: "FB Reels", icon: Facebook },
        ],
        product: [
            { id: "tiktok", label: "TikTok Shop", icon: MessageCircle },
            { id: "shopee", label: "Shopee", icon: ShoppingCart },
        ],
        forum: [
            { id: "reddit", label: "Reddit", icon: MessageSquare },
            { id: "fanpage", label: "Fanpage", icon: Facebook },
        ],
    };

    const handleCategoryChange = (cat: CategoryType) => {
        setActiveCategory(cat);
        setActivePlatform(platforms[cat][0].id);
        setResults(null);
        setDiscoveredKeywords([]);
        setSelectedNiche(null);
    };

    const handleNicheClick = async (nicheLabel: string, nicheQuery: string) => {
        setSelectedNiche(nicheLabel);
        setIsDiscovering(true);
        setDiscoveredKeywords([]);
        try {
            const response = await fetch(`${BASE_API_URL}/research/youtube/keywords`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ niche: nicheQuery })
            });
            if (!response.ok) throw new Error("Failed to fetch keywords");
            const data = await response.json();
            setDiscoveredKeywords(data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsDiscovering(false);
        }
    };

    const handleSearch = async (e: React.FormEvent, customQuery?: string) => {
        if (e) e.preventDefault();
        const searchQuery = customQuery || url;
        if (!searchQuery) return;

        setLoading(true);
        setResults(null);
        try {
            if (activePlatform === "youtube") {
                const response = await fetch(`${BASE_API_URL}/research/youtube/search`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        query: searchQuery,
                        max_results: 12,
                        ...(lang !== "all" && { language: lang }),
                        time_period: period,
                        duration: duration
                    })
                });
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error("Backend Error Response:", errorText);
                    throw new Error(`Search failed: ${response.status}`);
                }
                const data = await response.json();
                setResults(data);
                setUrl(searchQuery);
            } else {
                // Mock fallback
                setTimeout(() => {
                    setLoading(false);
                    setResults([{ id: 1, title: "Mock Result", views: 10500, thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=400", author: "@mock", engagement_rate: 4.5, likes: 450, published_at: new Date().toISOString() }]);
                }, 1000);
            }
        } catch (error) {
            console.error(error);
            alert("Lỗi kết nối server backend!");
        } finally {
            setLoading(false);
        }
    };

    const formatDuration = (pt: string) => {
        if (!pt) return "";
        const match = pt.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
        if (!match) return "";
        const h = match[1] ? match[1].replace("H", "") : "";
        const m = match[2] ? match[2].replace("M", "") : "0";
        const s = match[3] ? match[3].replace("S", "") : "00";
        if (h) return `${h}:${m.padStart(2, '0')}:${s.padStart(2, '0')}`;
        return `${m}:${s.padStart(2, '0')}`;
    };

    const formatStat = (num: number) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
        if (num >= 1000) return (num / 1000).toFixed(1) + "K";
        return num.toString();
    };

    const [sortBy, setSortBy] = useState<string>("views");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

    const sortedResults = React.useMemo(() => {
        if (!results) return null;
        return [...results].sort((a, b) => {
            let valA = a[sortBy];
            let valB = b[sortBy];

            if (sortBy === "published_at") {
                valA = new Date(a.published_at).getTime();
                valB = new Date(b.published_at).getTime();
            }

            if (sortOrder === "desc") return valB - valA;
            return valA - valB;
        });
    }, [results, sortBy, sortOrder]);

    const toggleSort = (field: string) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortBy(field);
            setSortOrder("desc");
        }
    };

    return (
        <div className="max-w-7xl mx-auto pb-20 px-4 md:px-0">
            <div className="mb-10 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start space-x-2 mb-2">
                    <div className="p-2 rounded-xl bg-green-500/20 text-green-500">
                        <BarChart3 className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-black text-green-500 uppercase tracking-widest">Market intelligence</span>
                </div>
                <h1 className="text-5xl font-black mb-3 bg-gradient-to-r from-white via-white to-white/40 bg-clip-text text-transparent italic">Research Suite</h1>
                <p className="text-gray-400 max-w-2xl text-lg leading-relaxed">Đào sâu dữ liệu từ các nền tảng lớn để tìm kiếm cơ hội affiliate và ngách SaaS tiềm năng nhất.</p>
            </div>

            {/* Primary Category Switcher */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-xs text-white">
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => handleCategoryChange(cat.id as CategoryType)}
                        className={cn(
                            "group p-8 rounded-[40px] border transition-all text-left flex flex-col space-y-4 relative overflow-hidden",
                            activeCategory === cat.id
                                ? "bg-white/10 border-white/20 shadow-2xl shadow-blue-500/10"
                                : "bg-white/5 border-white/5 hover:bg-white/8 hover:border-white/10"
                        )}
                    >
                        <div className={cn("p-4 rounded-3xl bg-black/40 w-fit group-hover:scale-110 transition-transform", cat.color)}>
                            <cat.icon className="w-8 h-8" />
                        </div>
                        <div className="relative z-10">
                            <h3 className="font-black text-2xl mb-1">{cat.label}</h3>
                            <span className="text-gray-400 font-medium">Khám phá thị trường...</span>
                        </div>
                        {activeCategory === cat.id && (
                            <div className="absolute top-0 right-0 p-4">
                                <TrendingUp className="w-5 h-5 text-green-500 animate-pulse" />
                            </div>
                        )}
                    </button>
                ))}
            </div>

            <div className="p-10 rounded-[50px] border border-white/10 bg-white/5 backdrop-blur-xl relative shadow-inner">
                {/* Search & Tool Bar */}
                <div className="flex flex-col space-y-6 mb-10">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        {/* Platform Select */}
                        <div className="flex p-1.5 bg-black/40 border border-white/10 rounded-2xl w-fit">
                            {platforms[activeCategory].map((platform) => (
                                <button
                                    key={platform.id}
                                    onClick={() => setActivePlatform(platform.id)}
                                    className={cn(
                                        "flex items-center px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                        activePlatform === platform.id
                                            ? "bg-white/10 text-white shadow-xl"
                                            : "text-gray-500 hover:text-gray-300"
                                    )}
                                >
                                    <platform.icon className="w-4 h-4 mr-2" />
                                    {platform.label}
                                </button>
                            ))}
                        </div>

                        {/* Search Bar */}
                        <form onSubmit={(e) => handleSearch(e)} className="flex-1 flex gap-3">
                            <div className="relative flex-1 group">
                                <LinkIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-green-500 transition-colors" />
                                <input
                                    type="text"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder={`Search ${activePlatform}...`}
                                    className="w-full bg-black/40 border-2 border-white/5 rounded-3xl py-4.5 pl-14 pr-6 text-white outline-none focus:border-green-500/30 transition-all font-medium text-lg"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading || !url}
                                className="bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white px-10 rounded-3xl font-black transition-all flex items-center shadow-2xl shadow-green-500/20 active:scale-95"
                            >
                                {loading ? (
                                    <Clock className="animate-spin w-6 h-6 mr-2" />
                                ) : (
                                    <Search className="w-6 h-6 mr-2" />
                                )}
                                {loading ? "Analysing..." : "Analyst"}
                            </button>
                        </form>
                    </div>

                    {/* Advanced Filters */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-6 border-t border-white/5">
                        <div className="flex flex-wrap items-center gap-6">
                            {/* Lang Filter */}
                            <div className="flex items-center space-x-3">
                                <Languages className="w-4 h-4 text-gray-500" />
                                <div className="flex bg-black/20 rounded-xl p-1">
                                    {["all", "vi", "en"].map((l) => (
                                        <button
                                            key={l}
                                            onClick={() => setLang(l)}
                                            className={cn(
                                                "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all",
                                                lang === l ? "bg-white/10 text-white" : "text-gray-600 hover:text-gray-400"
                                            )}
                                        >
                                            {l}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Time Period Filter */}
                            <div className="flex items-center space-x-3">
                                <Calendar className="w-4 h-4 text-gray-500" />
                                <div className="flex bg-black/20 rounded-xl p-1">
                                    {[
                                        { id: "day", label: "24H" },
                                        { id: "week", label: "7D" },
                                        { id: "month", label: "30D" }
                                    ].map((p) => (
                                        <button
                                            key={p.id}
                                            onClick={() => setPeriod(p.id)}
                                            className={cn(
                                                "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all",
                                                period === p.id ? "bg-white/10 text-white" : "text-gray-600 hover:text-gray-400"
                                            )}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                <Clock className="w-4 h-4 text-gray-500" />
                                <div className="flex bg-black/20 rounded-xl p-1">
                                    {[
                                        { id: "any", label: "ALL" },
                                        { id: "short", label: "Shorts" },
                                        { id: "medium", label: "Medium" },
                                        { id: "long", label: "Long" }
                                    ].map((d) => (
                                        <button
                                            key={d.id}
                                            onClick={() => setDuration(d.id)}
                                            className={cn(
                                                "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all",
                                                duration === d.id ? "bg-white/10 text-white" : "text-gray-600 hover:text-gray-400"
                                            )}
                                        >
                                            {d.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex items-center space-x-2 bg-black/40 p-1 rounded-2xl border border-white/5">
                            <button
                                onClick={() => setViewMode("grid")}
                                className={cn("p-2 rounded-xl transition-all", viewMode === "grid" ? "bg-white/10 text-white" : "text-gray-600")}
                            >
                                <LayoutGrid className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setViewMode("list")}
                                className={cn("p-2 rounded-xl transition-all", viewMode === "list" ? "bg-white/10 text-white" : "text-gray-600")}
                            >
                                <ListIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Niche Step 1: Selection */}
                    <div className="flex flex-col space-y-4 pt-2">
                        <div className="flex flex-wrap gap-2">
                            <span className="text-[10px] font-black text-gray-500 flex items-center mr-2 uppercase tracking-[0.2em]">
                                <Sparkles className="w-3 h-3 mr-1 text-yellow-500" /> Choose Niche:
                            </span>
                            {niches.map((niche) => (
                                <button
                                    key={niche.label}
                                    onClick={() => handleNicheClick(niche.label, niche.query)}
                                    className={cn(
                                        "px-5 py-2 rounded-2xl border text-xs font-bold transition-all italic tracking-tight",
                                        selectedNiche === niche.label
                                            ? "bg-green-500 border-transparent text-black shadow-lg shadow-green-500/20"
                                            : "border-white/5 bg-white/5 hover:bg-white/10 text-gray-400"
                                    )}
                                >
                                    # {niche.label}
                                </button>
                            ))}
                        </div>

                        {/* Niche Step 2: Keyword Discovery */}
                        {(isDiscovering || discoveredKeywords.length > 0) && (
                            <div className="p-6 rounded-[32px] bg-black/40 border border-white/5 animate-in fade-in slide-in-from-top-4 duration-500">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center space-x-2">
                                        <Tag className="w-4 h-4 text-green-500" />
                                        <span className="text-xs font-black text-white uppercase tracking-widest">Trending in {selectedNiche}</span>
                                    </div>
                                    <button
                                        onClick={() => handleNicheClick(selectedNiche!, niches.find(n => n.label === selectedNiche)?.query || "")}
                                        disabled={isDiscovering}
                                        className="flex items-center text-[10px] font-bold text-gray-500 hover:text-white transition-colors uppercase tracking-tight group"
                                    >
                                        <RefreshCcw className={cn("w-3 h-3 mr-1.5 group-hover:rotate-180 transition-transform duration-500", isDiscovering && "animate-spin")} />
                                        Refresh Trends
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {isDiscovering ? (
                                        Array.from({ length: 5 }).map((_, i) => (
                                            <div key={i} className="h-8 w-24 bg-white/5 animate-pulse rounded-xl" />
                                        ))
                                    ) : (
                                        discoveredKeywords.map((kw, i) => (
                                            <button
                                                key={i}
                                                onClick={(e) => handleSearch(e as any, kw)}
                                                className="px-4 py-2 bg-white/5 border border-white/[0.05] hover:bg-green-500/[0.1] hover:border-green-500/30 hover:text-green-400 rounded-xl text-xs font-medium text-gray-400 transition-all"
                                            >
                                                {kw}
                                            </button>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Results Section */}
                <div className="min-h-[400px]">
                    {sortedResults ? (
                        viewMode === "grid" ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                {sortedResults.map((item) => (
                                    <div key={item.id} className="group flex flex-col bg-white/[0.02] border border-white/5 rounded-[40px] overflow-hidden hover:bg-white/[0.04] hover:border-green-500/20 transition-all p-4">
                                        <div className="relative aspect-video rounded-[30px] overflow-hidden mb-5 shadow-2xl">
                                            <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                                            {item.duration && (
                                                <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-black text-white border border-white/10">
                                                    {formatDuration(item.duration)}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-4 px-2">
                                            <a
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block font-black text-white text-lg leading-[1.3] line-clamp-2 h-12 group-hover:text-green-500 transition-colors"
                                            >
                                                {item.title}
                                            </a>
                                            <div className="flex items-center text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                                                <span>{item.author}</span>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="bg-black/40 rounded-2xl p-3 flex flex-col items-center justify-center border border-white/[0.05]">
                                                    <span className="text-[10px] text-gray-500 mb-1 uppercase tracking-tight">Views</span>
                                                    <span className="text-sm font-black text-white">{formatStat(item.views)}</span>
                                                </div>
                                                <div className="bg-black/40 rounded-2xl p-3 flex flex-col items-center justify-center border border-white/[0.05]">
                                                    <span className="text-[10px] text-gray-500 mb-1 uppercase tracking-tight">Rate</span>
                                                    <span className="text-sm font-black text-green-500">{item.engagement_rate}%</span>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => handleBridgeToStudio(item)}
                                                className="w-full py-4 bg-white/5 border border-white/10 rounded-3xl text-xs font-black uppercase tracking-widest hover:bg-green-500 hover:text-black transition-all"
                                            >
                                                BRIDGE TO STUDIO
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            /* List View */
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-separate border-spacing-y-4 -mt-4">
                                    <thead>
                                        <tr className="text-gray-500 text-[10px] font-black uppercase tracking-widest">
                                            <th className="px-6 py-2">Preview</th>
                                            <th className="px-6 py-2">Video Title & Channel</th>
                                            <th
                                                className="px-6 py-2 text-center cursor-pointer hover:text-white transition-colors"
                                                onClick={() => toggleSort("views")}
                                            >
                                                Views {sortBy === "views" && (sortOrder === "desc" ? "↓" : "↑")}
                                            </th>
                                            <th
                                                className="px-6 py-2 text-center cursor-pointer hover:text-white transition-colors"
                                                onClick={() => toggleSort("likes")}
                                            >
                                                Likes {sortBy === "likes" && (sortOrder === "desc" ? "↓" : "↑")}
                                            </th>
                                            <th className="px-6 py-2 text-center">Engagement</th>
                                            <th
                                                className="px-6 py-2 cursor-pointer hover:text-white transition-colors"
                                                onClick={() => toggleSort("published_at")}
                                            >
                                                Date {sortBy === "published_at" && (sortOrder === "desc" ? "↓" : "↑")}
                                            </th>
                                            <th className="px-6 py-2 text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sortedResults.map((item) => (
                                            <tr key={item.id} className="group bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-all">
                                                <td className="px-6 py-4 first:rounded-l-[30px]">
                                                    <div className="w-32 aspect-video rounded-2xl overflow-hidden relative shadow-lg">
                                                        <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
                                                        {item.duration && (
                                                            <div className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded text-[8px] font-bold text-white">
                                                                {formatDuration(item.duration)}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 max-w-md">
                                                    <div className="flex flex-col">
                                                        <a
                                                            href={item.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="font-black text-white text-base leading-tight mb-1 line-clamp-2 hover:text-green-500 cursor-pointer transition-colors"
                                                        >
                                                            {item.title}
                                                        </a>
                                                        <span className="text-xs text-gray-500 font-bold uppercase">{item.author}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center font-black text-white">{formatStat(item.views)}</td>
                                                <td className="px-6 py-4 text-center font-black text-white">{formatStat(item.likes)}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="flex flex-col items-center">
                                                        <span className="text-green-500 font-black">{item.engagement_rate}%</span>
                                                        <div className="w-12 h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                                                            <div className="h-full bg-green-500" style={{ width: `${Math.min(item.engagement_rate * 10, 100)}%` }}></div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-xs font-bold text-gray-500">
                                                    {new Date(item.published_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 last:rounded-r-[30px] text-center">
                                                    <button
                                                        onClick={() => handleBridgeToStudio(item)}
                                                        title="Dẫn dữ liệu này sang AI Studio"
                                                        className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-green-500 hover:text-black transition-all group/btn"
                                                    >
                                                        <Sparkles className="w-5 h-5 group-hover/btn:animate-spin" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )
                    ) : (
                        <div className="py-40 text-center">
                            <div className="w-32 h-32 bg-white/5 rounded-[50px] flex items-center justify-center mx-auto mb-10 border border-white/10 shadow-2xl group cursor-pointer hover:bg-white/10 transition-all rotate-12 hover:rotate-0">
                                <Search className="w-14 h-14 text-gray-700 group-hover:text-green-500 transition-colors" />
                            </div>
                            <h3 className="text-3xl font-black text-white mb-3 italic">Bắt đầu nghiên cứu</h3>
                            <p className="text-gray-500 max-w-[400px] mx-auto text-lg leading-relaxed">Chọn một danh mục bên trên và nhập từ khóa để khám phá cơ hội từ dữ liệu thực tế.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
