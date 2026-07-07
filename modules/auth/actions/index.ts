"use server";
import { cookies } from "next/headers";
import axios from "axios";

const GATEWAY_URL = process.env.API_GATEWAY_URL || "http://localhost:4000/api/v1";

async function getAuthHeaders() {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (token) {
        return {
            Authorization: `Bearer ${token}`
        };
    }
    return {};
}

export const onBoardUser = async () => {
    try {
        const cookieStore = await cookies();
        const loggedOut = cookieStore.get("logged_out")?.value;
        if (loggedOut === "true") {
            return { success: false, error: "User has explicitly logged out" };
        }
        let token = cookieStore.get("token")?.value;

        if (!token) {
            // Attempt to login as mock admin
            try {
                const loginRes = await axios.post(`${GATEWAY_URL}/auth/login`, {
                    email: "admin@leetcode.com",
                    password: "password123"
                });
                token = loginRes.data.data.token;
                if (token) {
                    cookieStore.set("token", token, { path: "/", maxAge: 60 * 60 * 24 * 7 });
                }
            } catch (err: any) {
                // If login fails, try to register the mock admin
                try {
                    await axios.post(`${GATEWAY_URL}/auth/register`, {
                        email: "admin@leetcode.com",
                        password: "password123",
                        username: "mockadmin",
                        firstName: "Mock",
                        lastName: "Admin",
                        role: "admin"
                    });
                    // Login after registration
                    const loginRes = await axios.post(`${GATEWAY_URL}/auth/login`, {
                        email: "admin@leetcode.com",
                        password: "password123"
                    });
                    token = loginRes.data.data.token;
                    if (token) {
                        cookieStore.set("token", token, { path: "/", maxAge: 60 * 60 * 24 * 7 });
                    }
                } catch (regErr) {
                    console.error("Failed to register mock admin", regErr);
                }
            }
        }

        if (!token) {
            return { success: false, error: "Failed to onboard user" };
        }

        const headers = { Authorization: `Bearer ${token}` };
        const profileRes = await axios.get(`${GATEWAY_URL}/users/me`, { headers });
        const user = profileRes.data.data;

        return {
            success: true,
            user: {
                id: user.id || user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                imageUrl: user.imageUrl || "https://avatar.iran.liara.run/public/boy?username=mockadmin",
                role: (user.role || "user").toUpperCase()
            }
        };
    } catch (error: any) {
        console.error("Error onboarding user:", error.message || error);
        return {
            success: false,
            error: "Failed to onboard user"
        };
    }
};

export const currentUserRole = async () => {
    try {
        const headers = await getAuthHeaders();
        if (!headers.Authorization) {
            const onboard = await onBoardUser();
            if (onboard.success && onboard.user) {
                return onboard.user.role;
            }
            return "USER";
        }

        const profileRes = await axios.get(`${GATEWAY_URL}/users/me`, { headers });
        const user = profileRes.data.data;
        return (user.role || "user").toUpperCase();
    } catch (error) {
        console.error("Error fetching user role:", error);
        return "USER";
    }
};

export const getCurrentUserDetails = async () => {
    try {
        const headers = await getAuthHeaders();
        if (!headers.Authorization) {
            const onboard = await onBoardUser();
            if (!onboard.success) {
                return {
                    success: false,
                    error: "Not authenticated"
                };
            }
            // Re-fetch headers after onboarding
            const cookieStore = await cookies();
            const token = cookieStore.get("token")?.value;
            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }
        }

        // Fetch profile, playlists, solved problems, and submissions
        const profileRes = await axios.get(`${GATEWAY_URL}/users/me`, { headers });
        const user = profileRes.data.data;
        const userId = user.id || user._id;

        const [playlistsRes, solvedRes, submissionsRes] = await Promise.all([
            axios.get(`${GATEWAY_URL}/playlists`, { headers }).catch(() => ({ data: { data: [] } })),
            axios.get(`${GATEWAY_URL}/users/me/solved`, { headers }).catch(() => ({ data: { data: [] } })),
            axios.get(`${GATEWAY_URL}/submissions/user/${userId}`, { headers }).catch(() => ({ data: { data: [] } }))
        ]);

        const playlists = playlistsRes.data.data || [];
        const solvedProblemIds = solvedRes.data.data || [];
        const submissions = submissionsRes.data.data || [];

        // Map submissions to match frontend keys
        const mappedSubmissions = submissions.map((sub: any) => ({
            id: sub.id || sub._id,
            userId: sub.userId,
            problemId: sub.problemId,
            code: sub.code,
            language: sub.language.toUpperCase(),
            status: sub.status === "accepted"
                ? "Accepted"
                : sub.status === "wrong_answer"
                    ? "Wrong Answer"
                    : sub.status === "time_limit_exceeded"
                        ? "Time Limit Exceeded"
                        : "Failed",
            submissionData: sub.submissionData,
            memory: sub.submissionData?.memory || null,
            time: sub.submissionData?.time || null,
            createdAt: sub.createdAt,
            updatedAt: sub.updatedAt
        }));

        // Map playlists
        const mappedPlaylists = playlists.map((p: any) => ({
            id: p.id || p._id,
            name: p.name,
            description: p.description,
            problems: p.problems || [],
            createdAt: p.createdAt
        }));

        // Map solved problems
        const solvedProblems = solvedProblemIds.map((probId: string, index: number) => ({
            id: `${userId}-${probId}-${index}`,
            problemId: probId,
            createdAt: new Date(),
            userId: userId
        }));

        return {
            id: userId,
            firstName: user.firstName || "User",
            lastName: user.lastName || "",
            email: user.email,
            imageUrl: user.imageUrl || "https://avatar.iran.liara.run/public/boy",
            role: (user.role || "user").toUpperCase(),
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            submissions: mappedSubmissions,
            playlists: mappedPlaylists,
            solvedProblems: solvedProblems
        };

    } catch (error: any) {
        console.error("Error fetching user details:", error.message || error);
        return {
            success: false,
            error: "Failed to fetch user details"
        };
    }
};

export const loginUser = async (formData: any) => {
    try {
        const { email, password } = formData;
        const response = await axios.post(`${GATEWAY_URL}/auth/login`, { email, password });
        const token = response.data.data.token;

        if (token) {
            const cookieStore = await cookies();
            cookieStore.set("token", token, { path: "/", maxAge: 60 * 60 * 24 * 7 });
            cookieStore.delete("logged_out");
            return { success: true };
        }
        return { success: false, error: "Authentication failed" };
    } catch (error: any) {
        console.error("Login error:", error.response?.data || error.message || error);
        return {
            success: false,
            error: error.response?.data?.message || "Invalid email or password"
        };
    }
};

export const registerUser = async (formData: any) => {
    try {
        const { email, password, username, firstName, lastName } = formData;
        await axios.post(`${GATEWAY_URL}/auth/register`, {
            email,
            password,
            username,
            firstName,
            lastName,
            role: "user"
        });

        // Automatically login after successful registration
        return await loginUser({ email, password });
    } catch (error: any) {
        console.error("Registration error:", error.response?.data || error.message || error);
        return {
            success: false,
            error: error.response?.data?.message || "Failed to register user"
        };
    }
};

export const logoutUser = async () => {
    try {
        const cookieStore = await cookies();
        cookieStore.delete("token");
        cookieStore.set("logged_out", "true", { path: "/", maxAge: 60 * 60 * 24 * 7 });
        return { success: true };
    } catch (error) {
        console.error("Logout error:", error);
        return { success: false, error: "Failed to logout" };
    }
};
