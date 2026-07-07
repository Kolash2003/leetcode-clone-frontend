import { NextRequest, NextResponse } from "next/server";
import { currentUserRole, getCurrentUserDetails } from "@/modules/auth/actions";
import { cookies } from "next/headers";
import axios from "axios";

const GATEWAY_URL = process.env.API_GATEWAY_URL || "http://localhost:4000/api/v1";

export async function POST(request: NextRequest) {
    try {
        const userRole = await currentUserRole();

        if (userRole !== "ADMIN") {
            return NextResponse.json({
                error: "Unauthorized: Admin privileges required",
                success: false
            }, { status: 401 });
        }

        const user = await getCurrentUserDetails();

        if (!user || 'error' in user) {
            return NextResponse.json({
                error: "User not found",
                success: false
            }, { status: 401 });
        }

        const body = await request.json();
        const {
            title,
            description,
            difficulty,
            tags,
            examples,
            constraints,
            testCases,
            codeSnippets,
            referenceSolutions,
            hints,
            editorial
        } = body;

        if (!title || !description || !difficulty || !tags || !examples || !constraints || !testCases || !codeSnippets || !referenceSolutions) {
            return NextResponse.json({
                error: "Missing required fields",
                success: false
            }, { status: 400 });
        }

        if (!Array.isArray(testCases) || testCases.length === 0) {
            return NextResponse.json({
                error: "At least one test case is required",
                success: false
            }, { status: 400 });
        }

        // Map tags
        const flatTags = Array.isArray(tags)
            ? tags.map((t: any) => (typeof t === "string" ? t : t.value || t))
            : tags;

        // Map testcases to lowercase property matching Mongoose schema
        const mappedTestCases = testCases.map((tc: any) => ({
            input: tc.input,
            output: tc.output
        }));

        // Lowercase keys of codeSnippets and referenceSolutions for backend runner
        const mappedCodeSnippets: Record<string, string> = {};
        if (codeSnippets) {
            for (const [k, v] of Object.entries(codeSnippets)) {
                mappedCodeSnippets[k.toLowerCase()] = v as string;
            }
        }

        const mappedReferenceSolutions: Record<string, string> = {};
        if (referenceSolutions) {
            for (const [k, v] of Object.entries(referenceSolutions)) {
                mappedReferenceSolutions[k.toLowerCase()] = v as string;
            }
        }

        // Get token for auth header
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;
        const headers: Record<string, string> = {};
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        const payload = {
            title,
            description,
            difficulty: difficulty.toLowerCase(),
            tags: flatTags,
            examples,
            constraints,
            testcases: mappedTestCases,
            codeSnippets: mappedCodeSnippets,
            referenceSolutions: mappedReferenceSolutions,
            hints,
            editorial
        };

        const response = await axios.post(`${GATEWAY_URL}/problems`, payload, { headers });

        return NextResponse.json({
            success: true,
            message: "Problem created successfully",
            data: response.data.data
        }, { status: 201 });

    } catch (error: any) {
        console.error("Failed to create problem:", error.response?.data || error.message || error);

        return NextResponse.json(
            {
                success: false,
                message: error.response?.data?.message || "Internal server error",
                error: error.message
            },
            { status: error.response?.status || 500 }
        );
    }
}