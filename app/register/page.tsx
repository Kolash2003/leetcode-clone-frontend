"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "@/modules/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert, UserPlus, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function RegisterPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password || !username || !firstName || !lastName) {
            setError("All fields are required.");
            return;
        }

        try {
            setIsLoading(true);
            setError("");
            const res = await registerUser({
                email,
                password,
                username,
                firstName,
                lastName
            });

            if (res.success) {
                toast.success("Successfully registered account!");
                router.push("/problems");
                router.refresh();
            } else {
                setError(res.error || "Failed to register account.");
                toast.error(res.error || "Registration failed.");
            }
        } catch (err) {
            console.error("Register page error:", err);
            setError("Something went wrong. Please try again.");
            toast.error("Something went wrong.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden py-16 px-4 bg-zinc-950">
            {/* Background design */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#4f46e510,transparent_50%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,#ea580c12,transparent_50%)]" />

            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-6">
                    <Link href="/" className="inline-flex items-center gap-2 text-2xl font-black text-white tracking-wider">
                        <span className="px-2 py-1 bg-amber-500 rounded-lg text-black font-extrabold rotate-[-3deg]">LC</span>
                        CLONE
                    </Link>
                    <p className="text-zinc-400 mt-2 text-sm">Join LC Clone. Practice, solve, and stand out.</p>
                </div>

                <Card className="border border-zinc-800 bg-zinc-900/70 backdrop-blur-xl shadow-2xl">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl font-bold text-white text-center">Create Account</CardTitle>
                        <CardDescription className="text-zinc-400 text-center">
                            Sign up today and accelerate your coding journey
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {error && (
                            <div className="flex items-center gap-2 p-3 bg-red-950/50 border border-red-800 rounded-lg text-red-400 text-sm">
                                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">First Name</label>
                                    <Input
                                        type="text"
                                        placeholder="John"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        className="bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500 focus:border-amber-500 focus:ring-amber-500"
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Last Name</label>
                                    <Input
                                        type="text"
                                        placeholder="Doe"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        className="bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500 focus:border-amber-500 focus:ring-amber-500"
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Username</label>
                                <Input
                                    type="text"
                                    placeholder="johndoe"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500 focus:border-amber-500 focus:ring-amber-500"
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Email Address</label>
                                <Input
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500 focus:border-amber-500 focus:ring-amber-500"
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Password</label>
                                <Input
                                    type="password"
                                    placeholder="Minimum 6 characters"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500 focus:border-amber-500 focus:ring-amber-500"
                                    disabled={isLoading}
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold h-11 transition-all mt-6"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Creating Account...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        <UserPlus className="w-4 h-4" />
                                        Sign Up
                                    </span>
                                )}
                            </Button>
                        </form>

                        <div className="text-center mt-6 text-sm text-zinc-500">
                            Already have an account?{" "}
                            <Link href="/login" className="text-amber-400 hover:underline inline-flex items-center gap-1 font-medium">
                                <ArrowLeft className="w-3 h-3" /> Back to Sign In
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
