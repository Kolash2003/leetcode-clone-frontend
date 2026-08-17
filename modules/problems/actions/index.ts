"use server";
import { getCurrentUserDetails } from "@/modules/auth/actions";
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

// Helper sleep function for polling
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const getAllProblems = async () => {
    try {
        const headers = await getAuthHeaders();
        const problemsRes = await axios.get(`${GATEWAY_URL}/problems`, { headers });
        const problems = problemsRes.data.data || [];

        // If user is authenticated, check which problems they have solved
        let solvedIds: string[] = [];
        if (headers.Authorization) {
            try {
                const solvedRes = await axios.get(`${GATEWAY_URL}/users/me/solved`, { headers });
                solvedIds = solvedRes.data.data || [];
            } catch (err) {
                console.error("Failed to fetch solved problems for user context", err);
            }
        }

        // Map problems and format difficulty to match what frontend uses (uppercase or Capitalized)
        const mappedProblems = problems.map((prob: any) => {
            const isSolved = solvedIds.includes(prob.id || prob._id);
            return {
                id: prob.id || prob._id,
                title: prob.title,
                description: prob.description,
                difficulty: (prob.difficulty || "easy").toUpperCase(),
                tags: prob.tags || [],
                constraints: prob.constraints,
                hints: prob.hints,
                editorial: prob.editorial,
                examples: prob.examples || {},
                codeSnippets: prob.codeSnippets,
                referenceSolutions: prob.referenceSolutions,
                createdAt: prob.createdAt,
                updatedAt: prob.updatedAt,
                solvedBy: isSolved ? [{ userId: "current" }] : []
            };
        });

        return {
            success: true,
            data: mappedProblems
        };
    } catch (error: any) {
        console.error("Error fetching problems: ", error.message || error);
        return {
            success: false,
            error: "Failed to fetch problems"
        };
    }
};

export const getProblemById = async (id: string) => {
    try {
        const headers = await getAuthHeaders();
        const response = await axios.get(`${GATEWAY_URL}/problems/${id}`, { headers });
        const prob = response.data.data;

        if (!prob) {
            return {
                success: false,
                error: "Problem not found"
            };
        }

        // Format to match frontend shape
        const mappedProblem = {
            id: prob.id || prob._id,
            title: prob.title,
            description: prob.description,
            difficulty: (prob.difficulty || "easy").toUpperCase(),
            tags: prob.tags || [],
            constraints: prob.constraints,
            hints: prob.hints,
            editorial: prob.editorial,
            examples: prob.examples || {},
            codeSnippets: prob.codeSnippets,
            referenceSolutions: prob.referenceSolutions,
            createdAt: prob.createdAt,
            updatedAt: prob.updatedAt,
            testCases: (prob.testcases || []).map((tc: any, index: number) => ({
                id: `${prob.id || prob._id}-tc-${index}`,
                input: tc.input,
                output: tc.output
            }))
        };

        return {
            success: true,
            data: mappedProblem
        };
    } catch (error: any) {
        console.error("Error fetching problem:", error.message || error);
        return {
            success: false,
            error: "Failed to fetch problem"
        };
    }
};

export const executeCode = async (
    source_code: string,
    language: string,
    id: string,
    isSubmit: boolean = true
) => {
    try {
        const headers = await getAuthHeaders();
        if (!headers.Authorization) {
            return {
                success: false,
                error: "User not authenticated"
            };
        }

        // Submit the code
        const submitRes = await axios.post(`${GATEWAY_URL}/submissions`, {
            problemId: id,
            code: source_code,
            language: language.toLowerCase(),
            isSubmit
        }, { headers });

        const initialSubmission = submitRes.data.data;
        const submissionId = initialSubmission.id || initialSubmission._id;

        // Poll for evaluation results
        let submission = initialSubmission;
        let attempts = 0;
        const maxAttempts = 30; // Max 15 seconds (30 * 500ms)

        while (submission.status === "pending" && attempts < maxAttempts) {
            await sleep(500);
            const pollRes = await axios.get(`${GATEWAY_URL}/submissions/${submissionId}`, { headers });
            submission = pollRes.data.data;
            attempts++;
        }

        if (submission.status === "pending") {
            return {
                success: false,
                error: "Code execution timed out. Please try again."
            };
        }

        // Fetch problem details to get reference test cases
        const problemRes = await axios.get(`${GATEWAY_URL}/problems/${id}`, { headers });
        const problem = problemRes.data.data;
        const testcases = problem.testcases || [];

        // Check if all test cases passed
        const finalStatus = submission.status;
        const isSuccess = finalStatus === "accepted";

        // Map status to uppercase frontend display format
        const displayStatus = finalStatus === "accepted"
            ? "Accepted"
            : finalStatus === "wrong_answer"
                ? "Wrong Answer"
                : finalStatus === "time_limit_exceeded"
                    ? "Time Limit Exceeded"
                    : "Failed";

        // Construct test cases outputs
        const outputResults = submission.submissionData?.output || [];
        const stdoutResults = submission.submissionData?.stdout || [];
        const timesArray = submission.submissionData?.time ? JSON.parse(submission.submissionData.time) : [];
        const memoriesArray = submission.submissionData?.memory ? JSON.parse(submission.submissionData.memory) : [];

        const mappedTestCases = testcases.map((tc: any, index: number) => {
            const status = outputResults[index] || "pending";
            const tcTime = timesArray[index] || "N/A";
            const tcMemory = memoriesArray[index] ? `${memoriesArray[index]} KB` : "N/A";

            let stdout: string;
            if (status === "AC") {
                stdout = tc.output;
            } else if (status === "TLE") {
                stdout = "Time Limit Exceeded";
            } else {
                stdout = stdoutResults[index] || "Wrong Output";
            }

            return {
                id: `${submissionId}-${index}`,
                passed: status === "AC",
                memory: tcMemory,
                time: tcTime,
                stdout,
                expected: tc.output
            };
        });

        // Mark problem as solved in AuthService if execution succeeded and it is a real submit
        if (isSuccess && isSubmit) {
            try {
                await axios.post(`${GATEWAY_URL}/users/me/solved`, { problemId: id }, { headers });
            } catch (err) {
                console.error("Failed to mark problem as solved in AuthService:", err);
            }
        }

        return {
            success: true,
            submission: {
                id: submissionId,
                status: displayStatus,
                createdAt: submission.createdAt,
                language: language.toUpperCase(),
                memory: submission.submissionData?.memory || null,
                time: submission.submissionData?.time || null,
                testCases: mappedTestCases
            }
        };

    } catch (error: any) {
        console.error("Error executing code:", error.message || error);
        return {
            success: false,
            error: "Failed to execute code"
        };
    }
};

export const getAllSubmissionByCurrentUserForProblem = async (problemId: string) => {
    try {
        const headers = await getAuthHeaders();
        if (!headers.Authorization) {
            return {
                success: false,
                error: "User not authenticated",
                data: []
            };
        }

        const profileRes = await axios.get(`${GATEWAY_URL}/users/me`, { headers });
        const user = profileRes.data.data;
        const userId = user.id || user._id;

        const submissionsRes = await axios.get(`${GATEWAY_URL}/submissions/user/${userId}`, { headers });
        const submissions = submissionsRes.data.data || [];

        // Filter submissions for this problem
        const filteredSubmissions = submissions.filter((sub: any) => sub.problemId === problemId);

        const mappedSubmissions = filteredSubmissions.map((sub: any) => ({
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

        return {
            success: true,
            data: mappedSubmissions
        };
    } catch (error: any) {
        console.error("Error fetching submission history:", error.message || error);
        return {
            success: false,
            error: "Failed to fetch submission history",
            data: []
        };
    }
};

export const deleteProblem = async (id: string) => {
    try {
        const headers = await getAuthHeaders();
        if (!headers.Authorization) {
            return {
                success: false,
                error: "User not authenticated"
            };
        }

        // Delete from ProblemService
        await axios.delete(`${GATEWAY_URL}/problems/${id}`, { headers });

        return {
            success: true
        };
    } catch (error: any) {
        console.error("Error deleting problem:", error.message || error);
        return {
            success: false,
            error: "Failed to delete problem"
        };
    }
};
