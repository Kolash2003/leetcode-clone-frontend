import { getCurrentUserDetails } from "@/modules/auth/actions";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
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

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUserDetails();

        if (!user || 'error' in user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 },
            );
        }

        const headers = await getAuthHeaders();
        const response = await axios.get(`${GATEWAY_URL}/playlists`, { headers });
        const playlists = response.data.data || [];

        // Map backend playlists to expected frontend keys
        const mappedPlaylists = playlists.map((p: any) => ({
            id: p.id || p._id,
            name: p.name,
            description: p.description,
            userId: p.userId,
            problems: (p.problems || []).map((probId: string) => ({
                problemId: probId,
                problem: {
                    id: probId,
                    title: "Problem Detail", // The UI reads title. If needed, the UI will load it, or we can just return a placeholder title
                    difficulty: "EASY"
                }
            })),
            createdAt: p.createdAt,
            updatedAt: p.updatedAt
        }));

        return NextResponse.json({
            success: true,
            playlists: mappedPlaylists,
        });
    } catch (error: any) {
        console.error("Error fetching playlists:", error.message || error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch playlists" },
            { status: 500 },
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUserDetails();

        if (!user || 'error' in user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 },
            );
        }

        const { name, description } = await request.json();

        if (!name) {
            return NextResponse.json(
                { success: false, error: "Name is required" },
                { status: 400 },
            );
        }

        const headers = await getAuthHeaders();
        const response = await axios.post(`${GATEWAY_URL}/playlists`, {
            name,
            description
        }, { headers });

        const playlist = response.data.data;

        return NextResponse.json({
            success: true,
            playlist: {
                id: playlist.id || playlist._id,
                name: playlist.name,
                description: playlist.description,
                userId: playlist.userId,
                problems: [],
                createdAt: playlist.createdAt
            },
        });
    } catch (error: any) {
        console.error("Error creating playlist:", error.message || error);
        return NextResponse.json(
            { success: false, error: "Failed to create playlist" },
            { status: 500 },
        );
    }
}