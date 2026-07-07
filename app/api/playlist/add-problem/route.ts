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

export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUserDetails();

        if (!user || 'error' in user) {
            return NextResponse.json({
                success: false,
                error: "Unauthorized."
            }, {
                status: 401
            });
        }

        const { problemId, playlistId } = await request.json();

        if (!problemId || !playlistId) {
            return NextResponse.json({
                success: false,
                error: "Problem Id and Playlist Id are required."
            }, {
                status: 400
            });
        }

        const headers = await getAuthHeaders();
        // Call backend AuthService POST /playlists/:id/problems
        await axios.post(`${GATEWAY_URL}/playlists/${playlistId}/problems`, {
            problemId
        }, { headers });

        return NextResponse.json({
            success: true,
            message: "Problem added to playlist successfully."
        }, {
            status: 200
        });

    } catch (error: any) {
        console.error("Error adding problem to playlist:", error.response?.data || error.message || error);
        return NextResponse.json({
            success: false,
            error: error.response?.data?.message || "Internal Server Error."
        }, {
            status: 500
        });
    }
}