"use client";

import React, { useState } from "react";
import { Loader2, Send, Image as ImageIcon, Film, Type, Maximize2, Download, Sparkles, Upload, X, Wand2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

type TabType = "script" | "image" | "video";
type ImageMode = "text-to-image" | "image-reference" | "restyle";

const BASE_API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://127.0.0.1:8000';

export default function GenerationPage() {
    const [activeTab, setActiveTab] = useState<TabType>("script");
    const [loading, setLoading] = useState(false);
    const [prompt, setPrompt] = useState("");
    const [result, setResult] = useState<{
        type: TabType;
        content: string;
        url?: string;
    } | null>(null);
    const [researchContext, setResearchContext] = useState<any | null>(null);
    const [imageMode, setImageMode] = useState<ImageMode>("text-to-image");
    const [selectedModel, setSelectedModel] = useState("NANO BANANA 1.0");
    const [visualSuggestion, setVisualSuggestion] = useState<string | null>(null);
    const [refImage, setRefImage] = useState<File | null>(null);
    const [refImagePreview, setRefImagePreview] = useState<string | null>(null);
    const [aspectRatio, setAspectRatio] = useState("9:16");
    const [quality, setQuality] = useState("High-Res");
    const [imageCount, setImageCount] = useState("1");

    React.useEffect(() => {
        const fetchResearchData = async () => {
            const searchParams = new URLSearchParams(window.location.search);
            const videoId = searchParams.get("video_id");
            const title = searchParams.get("title");
            const url = searchParams.get("url");

            if (videoId && title) {
                setLoading(true);
                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/research/youtube/transcript/${videoId}`);
                    const data = await res.json();

                    const context = {
                        title,
                        url,
                        transcript: data.transcript || "Không có bản phụ đề.",
                        timestamp: new Date().toISOString()
                    };
                    setResearchContext(context);
                    setPrompt(`Viết lại kịch bản dựa trên video này: "${title}". \n\nNội dung gốc (Transcript): ${context.transcript}`);
                } catch (error) {
                    console.error("Failed to fetch transcript in generation page:", error);
                    setResearchContext({ title, url, transcript: "Lỗi khi lấy phụ đề.", timestamp: new Date().toISOString() });
                    setPrompt(`Viết lại kịch bản dựa trên video này: "${title}". \n\n(Không lấy được phụ đề tự động)`);
                } finally {
                    setLoading(false);
                }
            } else {
                // Fallback to localStorage if no URL params
                const stored = localStorage.getItem("research_context");
                if (stored) {
                    try {
                        const parsed = JSON.parse(stored);
                        setResearchContext(parsed);
                        setPrompt(`Viết lại kịch bản dựa trên video này: "${parsed.title}". \n\nNội dung gốc (Transcript): ${parsed.transcript}`);
                    } catch (e) {
                        console.error("Failed to parse research context");
                    }
                }
            }
        };

        fetchResearchData();
    }, []);

    const clearContext = () => {
        localStorage.removeItem("research_context");
        setResearchContext(null);
        setPrompt("");
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setRefImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setRefImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeRefImage = () => {
        setRefImage(null);
        setRefImagePreview(null);
    };

    const pullFromScript = async () => {
        if (!result || result.type !== "script") {
            alert("Hãy tạo kịch bản trước khi lấy ý tưởng hình ảnh!");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${BASE_API_URL}/generation/extract-visual-prompt`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ script: result.content })
            });
            if (!res.ok) throw new Error("Correction failed");
            const data = await res.json();
            setVisualSuggestion(data.visual_prompt);
        } catch (error) {
            console.error("Failed to extract visual prompt:", error);
        } finally {
            setLoading(false);
        }
    };

    const transferToImage = () => {
        if (!visualSuggestion) return;
        setPrompt(visualSuggestion.replace(/^"|"$/g, ''));
        setActiveTab("image");
        setImageMode("text-to-image");
        setVisualSuggestion(null); // Clear suggestion after transfer
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEnhancePrompt = async () => {
        if (!prompt) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("prompt", prompt);
            formData.append("aspect_ratio", aspectRatio);
            formData.append("quality", quality);
            if (refImage) formData.append("image", refImage);

            const response = await fetch(`${BASE_API_URL}/generation/image-prompt`, {
                method: "POST",
                body: formData
            });
            if (!response.ok) throw new Error("Enhancement failed");
            const data = await response.json();
            setPrompt(data.enhanced_prompt.replace(/^"|"$/g, ''));
        } catch (error) {
            console.error("Enhancement Error:", error);
            alert("Không thể tối ưu prompt!");
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt) return;

        setLoading(true);

        try {
            if (activeTab === "script") {
                const response = await fetch(`${BASE_API_URL}/generation/script`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ prompt })
                });
                if (!response.ok) throw new Error("Generation failed");
                const data = await response.json();
                setResult({ type: "script", content: data.script });
            } else if (activeTab === "image") {
                // Clean the prompt before sending
                const cleanedPrompt = prompt
                    .replace(/\*\*Prompt tạo ảnh AI:\*\*/g, '')
                    .replace(/Prompt tạo ảnh AI:/g, '')
                    .replace(/^["'\s]+|["'\s]+$/g, '')
                    .trim();

                const formData = new FormData();
                formData.append("prompt", cleanedPrompt);
                formData.append("aspect_ratio", aspectRatio);
                formData.append("quality", quality);

                const response = await fetch(`${BASE_API_URL}/generation/generate`, {
                    method: "POST",
                    body: formData
                });
                if (!response.ok) throw new Error("Image generation failed");
                const data = await response.json();

                setResult({
                    type: "image",
                    content: data.prompt_used,
                    url: data.url
                });
            }
        } catch (error) {
            console.error("Generation Error:", error);
            alert("Lỗi khi tạo nội dung!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto pb-12">
            <div className="mb-8">
                <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">AI Studio</h1>
                <p className="text-gray-400">Transform your ideas into viral scripts, professional images, and cinematic videos.</p>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex p-1 bg-white/5 border border-white/10 rounded-2xl w-fit">
                    <button
                        onClick={() => setActiveTab("script")}
                        className={cn(
                            "flex items-center px-6 py-2.5 rounded-xl text-sm font-medium transition-all",
                            activeTab === "script" ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "text-gray-400 hover:text-white"
                        )}
                    >
                        <Type className="w-4 h-4 mr-2" />
                        Tạo Kịch Bản
                    </button>
                    <button
                        onClick={() => setActiveTab("image")}
                        className={cn(
                            "flex items-center px-6 py-2.5 rounded-xl text-sm font-medium transition-all",
                            activeTab === "image" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20" : "text-gray-400 hover:text-white"
                        )}
                    >
                        <ImageIcon className="w-4 h-4 mr-2" />
                        Tạo Ảnh
                    </button>
                    <button
                        onClick={() => setActiveTab("video")}
                        className={cn(
                            "flex items-center px-6 py-2.5 rounded-xl text-sm font-medium transition-all",
                            activeTab === "video" ? "bg-pink-600 text-white shadow-lg shadow-pink-500/20" : "text-gray-400 hover:text-white"
                        )}
                    >
                        <Film className="w-4 h-4 mr-2" />
                        Tạo Video
                    </button>
                </div>

                {activeTab === "image" && (
                    <div className="flex items-center space-x-3">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Model:</span>
                        <select
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm font-bold text-white outline-none focus:border-purple-500 transition-all cursor-pointer"
                        >
                            <option>NANO BANANA 1.0</option>
                            <option>NANO BANANA PRO</option>
                        </select>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Controls Sidebar */}
                <div className="lg:col-span-4 space-y-6">
                    {activeTab === "image" && (
                        <div className="flex space-x-8 mb-4 border-b border-white/5 pb-2">
                            {["text-to-image", "image-reference", "restyle"].map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => setImageMode(mode as ImageMode)}
                                    className={cn(
                                        "text-sm font-bold pb-2 transition-all relative capitalize",
                                        imageMode === mode ? "text-white" : "text-gray-500 hover:text-gray-300"
                                    )}
                                >
                                    {mode.replace(/-/g, " ")}
                                    {imageMode === mode && (
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#e2ff40] shadow-[0_0_10px_#e2ff40]" />
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="p-6 rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-sm shadow-2xl">
                        {activeTab === "image" && (
                            <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 flex items-center justify-between">
                                <div>
                                    <div className="flex items-center space-x-2 mb-1">
                                        <div className="w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center">
                                            <span className="text-[10px]">🍌</span>
                                        </div>
                                        <span className="text-xs font-black tracking-tighter text-white uppercase italic">Nano Banana AI</span>
                                        <span className="bg-yellow-500 text-[10px] font-black px-1.5 py-0.5 rounded text-black">POWERED</span>
                                    </div>
                                    <p className="text-[10px] text-gray-400">Pure Imagination, Minimal Effort.</p>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleGenerate} className="space-y-6">
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-500">
                                        Prompt <span className="text-red-500">(Required)</span>
                                    </label>
                                    {(activeTab === "script" && researchContext) && (
                                        <button
                                            onClick={clearContext}
                                            className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-1 rounded-lg hover:bg-blue-500/30 transition-all flex items-center"
                                        >
                                            <Sparkles className="w-3 h-3 mr-1" />
                                            Active Context (Clear X)
                                        </button>
                                    )}
                                    {activeTab === "image" && result?.type === "script" && (
                                        <button
                                            type="button"
                                            onClick={pullFromScript}
                                            className="text-[10px] text-purple-400 hover:text-purple-300 flex items-center transition-colors font-bold"
                                        >
                                            <Wand2 className="w-3 h-3 mr-1" />
                                            Pull from Script
                                        </button>
                                    )}
                                </div>
                                <div className="relative">
                                    <textarea
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        placeholder={
                                            activeTab === "image"
                                                ? "Please describe your creative ideas for the image..."
                                                : "Mô tả ý tưởng của bạn..."
                                        }
                                        className="w-full h-64 bg-black/40 border border-white/10 rounded-2xl p-5 text-white placeholder:text-gray-600 focus:border-[#e2ff40]/50 outline-none transition-all resize-none shadow-inner text-sm leading-relaxed"
                                    />
                                    {activeTab === "image" && (
                                        <div className="absolute bottom-4 left-4 text-[10px] text-gray-500 flex items-center space-x-2">
                                            <span>or</span>
                                            <button
                                                type="button"
                                                onClick={handleEnhancePrompt}
                                                disabled={loading}
                                                className="text-yellow-400 hover:text-yellow-300 font-bold flex items-center transition-colors"
                                            >
                                                {loading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Sparkles className="w-3 h-3 mr-1" />}
                                                tối ưu prompt chuyên nghiệp
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {activeTab === "image" && imageMode !== "text-to-image" && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Reference Image</label>
                                        <div className="relative group/upload">
                                            {refImagePreview ? (
                                                <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-xl">
                                                    <img src={refImagePreview} className="w-full h-full object-cover" />
                                                    <button
                                                        onClick={removeRefImage}
                                                        className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500/80 rounded-full text-white transition-all backdrop-blur-md"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className="flex flex-col items-center justify-center aspect-video w-full bg-white/5 border-2 border-dashed border-white/10 rounded-3xl cursor-pointer hover:bg-white/10 hover:border-[#e2ff40]/30 transition-all">
                                                    <Upload className="w-8 h-8 text-gray-600 mb-3" />
                                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Upload Reference Style</p>
                                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === "image" && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500">Aspect Ratio</label>
                                        <select
                                            value={aspectRatio}
                                            onChange={(e) => setAspectRatio(e.target.value)}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs font-bold outline-none focus:border-[#e2ff40] text-white transition-all"
                                        >
                                            <option>9:16 (Shorts)</option>
                                            <option>16:9 (YouTube)</option>
                                            <option>1:1 (Insta)</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500">Quality</label>
                                        <select
                                            value={quality}
                                            onChange={(e) => setQuality(e.target.value)}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs font-bold outline-none focus:border-[#e2ff40] text-white transition-all"
                                        >
                                            <option>Standard</option>
                                            <option>High-Res</option>
                                            <option>Ultra-Detail</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading || !prompt}
                                className={cn(
                                    "w-full py-4 rounded-2xl flex items-center justify-center font-black text-lg transition-all active:scale-95 shadow-xl",
                                    activeTab === "script" ? "bg-blue-600 hover:bg-blue-500 shadow-blue-500/20" :
                                        activeTab === "image" ? "bg-white text-black hover:bg-gray-100" :
                                            "bg-pink-600 hover:bg-pink-500"
                                )}
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin mr-2 h-6 w-6" />
                                ) : (
                                    activeTab === "image" ? <ImageIcon className="mr-2 h-5 w-5" /> : <Send className="mr-2 h-5 w-5" />
                                )}
                                {loading ? "PROCESSING..." : activeTab === "image" ? "GENERATE IMAGE" : "GENERATE"}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Content Preview */}
                <div className="lg:col-span-8 flex flex-col">
                    <div className="flex-1 p-8 rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl relative overflow-hidden group min-h-[500px]">
                        <div className="absolute top-6 left-8 flex items-center space-x-2">
                            <div className={cn("w-2 h-2 rounded-full", loading ? "animate-pulse bg-yellow-500" : "bg-green-500")} />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Preview Engine</span>
                        </div>

                        <div className="h-full flex flex-col justify-center items-center">
                            {loading ? (
                                <div className="text-center">
                                    <div className="relative mb-6">
                                        <div className="absolute inset-0 blur-2xl opacity-20 bg-blue-500 animate-pulse" />
                                        <Loader2 className="animate-spin h-16 w-16 text-blue-500 relative" />
                                    </div>
                                    <p className="text-blue-400 font-medium animate-pulse">Trí tuệ nhân tạo đang làm việc...</p>
                                </div>
                            ) : result ? (
                                <div className="w-full h-full animate-in fade-in zoom-in duration-500">
                                    {result.type === "script" && (
                                        <div className="flex flex-col h-full space-y-6">
                                            <div className="bg-black/40 rounded-3xl p-8 border border-white/5 flex-1 overflow-y-auto text-gray-300 markdown-content">
                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                    {result.content}
                                                </ReactMarkdown>
                                            </div>

                                            {!visualSuggestion ? (
                                                <button
                                                    onClick={pullFromScript}
                                                    disabled={loading}
                                                    className="w-full py-4 rounded-2xl bg-purple-600/20 text-purple-400 border border-purple-500/30 font-bold hover:bg-purple-600/30 transition-all flex items-center justify-center"
                                                >
                                                    {loading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Wand2 className="w-4 h-4 mr-2" />}
                                                    Gợi ý tạo prompt
                                                </button>
                                            ) : (
                                                <div className="bg-yellow-400/5 rounded-3xl p-6 border border-yellow-400/20 animate-in slide-in-from-bottom-4 duration-500">
                                                    <div className="flex items-center justify-between mb-4">
                                                        <div className="flex items-center space-x-2">
                                                            <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center text-[10px]">🍌</div>
                                                            <span className="text-xs font-black text-yellow-500 uppercase tracking-widest">Visual Suggestion</span>
                                                        </div>
                                                        <button
                                                            onClick={transferToImage}
                                                            className="px-4 py-2 bg-yellow-400 text-black rounded-xl text-xs font-black shadow-lg shadow-yellow-400/20 hover:scale-105 transition-all"
                                                        >
                                                            TRANSFER TO IMAGE
                                                        </button>
                                                    </div>
                                                    <p className="text-sm text-gray-300 italic">"{visualSuggestion}"</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {result.type === "image" && (
                                        <div className="w-full h-full flex flex-col space-y-6">
                                            <div className="relative aspect-video lg:aspect-square w-full rounded-3xl overflow-hidden group/img border border-white/10 shadow-2xl">
                                                <img src={result.url} alt="Generated" className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-all flex items-center justify-center space-x-4 backdrop-blur-sm">
                                                    <button className="p-4 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all">
                                                        <Download className="w-6 h-6 text-white" />
                                                    </button>
                                                    <button className="p-4 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all">
                                                        <Maximize2 className="w-6 h-6 text-white" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="bg-white/5 rounded-3xl p-6 border border-white/10 group">
                                                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-3">Final Nano Prompt</label>
                                                <p className="text-sm text-gray-300 leading-relaxed italic group-hover:text-white transition-colors">"{result.content}"</p>
                                            </div>
                                        </div>
                                    )}
                                    {result.type === "video" && (
                                        <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                                            <div className="w-full aspect-video bg-black/80 rounded-3xl border border-white/10 flex items-center justify-center relative group/vid overflow-hidden">
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-end p-8 flex-col justify-end translate-y-full group-hover/vid:translate-y-0 transition-transform">
                                                    <p className="text-white font-bold">{result.content}</p>
                                                    <span className="text-xs text-gray-400">1080p • 10s • Cinematic</span>
                                                </div>
                                                <Film className="w-16 h-16 text-gray-700" />
                                                <div className="absolute top-4 right-4 bg-pink-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase">Video Demo</div>
                                            </div>
                                            <button className="flex items-center px-6 py-3 bg-white/10 rounded-2xl text-sm font-medium hover:bg-white/20 transition-all">
                                                <Download className="w-4 h-4 mr-2" /> Tải về Video
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center group-hover:scale-105 transition-transform duration-500">
                                    <div className="w-24 h-24 bg-white/5 rounded-[40px] flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-2xl">
                                        <ImageIcon className="w-10 h-10 text-gray-600" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">Chưa có nội dung</h3>
                                    <p className="text-gray-500 text-sm max-w-[280px]">Nhập ý tưởng của bạn vào ô bên trái để bắt đầu tạo kịch bản, ảnh hoặc video.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
