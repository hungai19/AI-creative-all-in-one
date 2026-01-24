"use client";

import React from "react";
import { useAuth } from "@/modules/auth/AuthContext";
import { User, Shield, CreditCard, Bell, LogOut } from "lucide-react";

export default function SettingsPage() {
    const { user, logout } = useAuth();

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">Cài đặt</h1>
                <p className="text-gray-400">Quản lý tài khoản, gói dịch vụ và thông báo của bạn.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Profile Section */}
                <div className="md:col-span-1 space-y-4">
                    <div className="p-8 rounded-[40px] border border-white/10 bg-white/5 backdrop-blur-md text-center">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-white overflow-hidden border-4 border-white/10">
                            {user?.user_metadata?.avatar_url ? (
                                <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                user?.email?.charAt(0).toUpperCase()
                            )}
                        </div>
                        <h2 className="text-xl font-bold text-white">{user?.user_metadata?.full_name || "Người dùng AI"}</h2>
                        <p className="text-sm text-gray-500 mb-6">{user?.email}</p>
                        <button
                            onClick={logout}
                            className="w-full flex items-center justify-center space-x-2 py-3 rounded-2xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all font-bold"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Đăng xuất</span>
                        </button>
                    </div>
                </div>

                {/* Settings Options */}
                <div className="md:col-span-2 space-y-6">
                    <div className="p-8 rounded-[40px] border border-white/10 bg-white/5 backdrop-blur-md">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center">
                            <Shield className="w-5 h-5 mr-3 text-purple-400" />
                            Bảo mật & Tài khoản
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                                <div>
                                    <p className="text-sm font-bold text-white">Xác thực 2 lớp</p>
                                    <p className="text-xs text-gray-500">Bảo vệ tài khoản của bạn an toàn hơn.</p>
                                </div>
                                <div className="w-12 h-6 bg-gray-600 rounded-full relative">
                                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 rounded-[40px] border border-white/10 bg-white/5 backdrop-blur-md">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center">
                            <CreditCard className="w-5 h-5 mr-3 text-blue-400" />
                            Gói dịch vụ & Thanh toán
                        </h3>
                        <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">Gói hiện tại</p>
                                    <h4 className="text-2xl font-black text-white">Free Plan</h4>
                                </div>
                                <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold text-white border border-white/10">Mặc định</span>
                            </div>
                            <p className="text-sm text-gray-400 mb-6">Bạn đang sử dụng gói miễn phí. Nâng cấp để mở khóa thêm tính năng và lượt tạo video.</p>
                            <button className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black transition-all shadow-xl shadow-blue-600/20 uppercase tracking-wider text-sm">
                                Nâng cấp ngay
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
