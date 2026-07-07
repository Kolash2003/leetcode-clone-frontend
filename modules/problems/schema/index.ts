import { z } from "zod"

export const problemSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters"),
    description: z.string().min(10, "Description must be at least 10 characters"),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
    tags: z.array(z.object({ value: z.string() })).min(1, "At least one tag is required"),
    constraints: z.string().min(1, "Constraints are required"),
    hints: z.string().optional(),
    editorial: z.string().optional(),

    testCases: z
        .array(
            z.object({
                input: z.string().min(1, "Input is required"),
                output: z.string().min(1, "Input is required"),
            }),
        )
        .min(1, "At leat one test case is required"),
    examples: z.object({
        CPP: z.object({
            input: z.string().min(1, "Input is required"),
            output: z.string().min(1, "Output is required"),
            explanation: z.string().optional(),
        }),
        PYTHON: z.object({
            input: z.string().min(1, "Input is required"),
            output: z.string().min(1, "Output is required"),
            explanation: z.string().optional(),
        }),
    }),

    codeSnippets: z.object({
        CPP: z.string().min(1, "C++ code snippet is required"),
        PYTHON: z.string().min(1, "Python code snippet is required"),
    }),
    referenceSolutions: z.object({
        CPP: z.string().min(1, "C++ code snippet is required"),
        PYTHON: z.string().min(1, "Python code snippet is required"),
    }),
});

export const defaultFormValues = {
    title: "",
    description: "",
    difficulty: "EASY" as const,
    constraints: "",
    hints: "",
    editorial: "",
    testCases: [{ input: "", output: "" }],
    tags: [{ value: "" }],
    examples: {
        CPP: { input: "", output: "", explanation: "" },
        PYTHON: { input: "", output: "", explanation: "" },
    },
    codeSnippets: {
        CPP: "#include <iostream>\nusing namespace std;\n\nclass Solution {\npublic:\n    // Write your code here\n};",
        PYTHON: "def solution():\n    # Write your code here\n    pass",
    },
    referenceSolutions: {
        CPP: "// Add your reference solution here",
        PYTHON: "# Add your reference solution here",
    },
};


export const LANGUAGES = ["CPP", "PYTHON"];

export const DIFFICULTY_OPTIONS = [
    { value: "EASY", label: "Easy", className: "bg-green-100 text-green-800" },
    { value: "MEDIUM", label: "Medium", className: "bg-amber-100 text-amber-800" },
    { value: "HARD", label: "Hard", className: "bg-red-100 text-red-800" },
];