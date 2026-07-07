"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { logoutUser } from "@/modules/auth/actions";
import { LogOut, LogIn, Code2, User } from "lucide-react";
import { toast } from "sonner";

interface NavbarProps {
    user: any;
}

export const Navbar = ({ user }: NavbarProps) => {
    const router = useRouter();
    const isLoggedIn = !!user && !user.error && user.email;
    const isAdmin = isLoggedIn && user.role === "ADMIN";

    const handleLogout = async () => {
        try {
            const res = await logoutUser();
            if (res.success) {
                toast.success("Successfully logged out");
                router.push("/login");
                router.refresh();
            } else {
                toast.error("Failed to log out");
            }
        } catch (err) {
            console.error("Logout error:", err);
            toast.error("Something went wrong");
        }
    };

    // Get user initial
    const getInitial = () => {
        if (!user) return "U";
        if (user.firstName) return user.firstName[0].toUpperCase();
        if (user.username) return user.username[0].toUpperCase();
        if (user.email) return user.email[0].toUpperCase();
        return "U";
    };

    return (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-5xl px-4">
            <div className="bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl shadow-xl transition-all duration-200">
                <div className="px-6 py-3 flex justify-between items-center">
                    {/* Logo and name */}
                    <Link href="/" className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-amber-500 rounded-lg text-black font-extrabold rotate-[-3deg] text-sm">LC</span>
                        <span className="font-bold text-xl tracking-widest text-white">
                            LeetCode
                        </span>
                    </Link>

                    {/* Navigation links */}
                    <div className="flex flex-row items-center justify-center gap-x-6">
                        <Link
                            href="/problems"
                            className="text-sm font-medium text-zinc-400 hover:text-amber-400 transition-colors"
                        >
                            Problems
                        </Link>
                        {isLoggedIn && (
                            <Link
                                href="/profile"
                                className="text-sm font-medium text-zinc-400 hover:text-amber-400 transition-colors"
                            >
                                Profile
                            </Link>
                        )}
                    </div>

                    {/* Right action group */}
                    <div className="flex items-center gap-4">
                        <ModeToggle />
                        
                        {isAdmin && (
                            <Link href="/create-problem">
                                <Button variant="outline" size="sm" className="border-zinc-800 text-zinc-300 hover:text-amber-400">
                                    Create Problem
                                </Button>
                            </Link>
                        )}

                        {isLoggedIn ? (
                            <div className="flex items-center gap-3">
                                <Link href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md uppercase">
                                        {getInitial()}
                                    </div>
                                    <span className="text-sm font-medium text-zinc-300 hidden sm:inline max-w-[100px] truncate">
                                        {user.firstName || user.username || "Profile"}
                                    </span>
                                </Link>

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={handleLogout}
                                    className="text-zinc-400 hover:text-red-400 hover:bg-red-950/20"
                                    title="Sign Out"
                                >
                                    <LogOut className="w-4 h-4" />
                                </Button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link href="/login">
                                    <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
                                        Sign In
                                    </Button>
                                </Link>
                                <Link href="/register">
                                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-black font-semibold">
                                        Sign Up
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
