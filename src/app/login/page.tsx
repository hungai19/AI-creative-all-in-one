"use client";

import React from "react";
import { useAuth } from "@/modules/auth/AuthContext";
import { LogIn, Rocket } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const { user, loginWithGoogle } = useAuth();
    const router = useRouter();

    // Redirect if already logged in
    if (user) {
        router.push("/");
        return null;
    }

    return (
        <div className="min-h-screen bg-black flex items-center justify-center p-6 bg-[grid-white/5]">
            <div className="max-w-md w-full p-12 rounded-[48px] border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl relative overflow-hidden group">
                <div className="absolute -top-24 -left-24 w-64 h-64 bg-green-500/20 rounded-full blur-[120px] group-hover:bg-green-500/30 transition-all duration-700" />
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-500/20 rounded-full blur-[120px] group-hover:bg-blue-500/30 transition-all duration-700" />

                <div className="relative text-center space-y-8">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-blue-600 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-green-500/20">
                        <Rocket className="w-10 h-10 text-white" />
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-3xl font-black text-white tracking-tight">AI Creative Hub</h1>
                        <p className="text-gray-400 text-sm">Chào mừng bạn! Đăng nhập để bắt đầu sáng tạo video triệu views.</p>
                    </div>

                    <button
                        onClick={loginWithGoogle}
                        className="w-full flex items-center justify-center space-x-3 bg-white text-black hover:bg-gray-100 py-4 rounded-2xl font-black transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-xl"
                    >
                        <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
                        <span>Tiếp tục với Gmail</span>
                    </button>

                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                        Powered by Supabase & Gemini
                    </p>
                </div>
            </div>
        </div>
    );
}
