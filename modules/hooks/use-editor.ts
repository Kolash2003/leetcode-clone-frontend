"use client"

import { useEffect, useState } from "react";
import { executeCode } from "../problems/actions";
import { toast } from "sonner";

export function useEditor(problem: any, initialLanguage = "PYTHON", onSubmissionSuccess?: () => void) {
    const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
    const [code, setCode] = useState("");
    const [isRunning, setIsRunning] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [executionResponse, setExecutionResponse] = useState<any>(null);

    useEffect(() => {
        const snippet = problem?.codeSnippets?.[selectedLanguage]
            || problem?.codeSnippets?.[selectedLanguage.toLowerCase()];
        if (snippet) {
            setCode(snippet);
        }
    }, [problem, selectedLanguage]);

    const handleRun = async () => {
        if (!problem) return;

        try {
            setIsRunning(true);
            setExecutionResponse(null);

            const res = await executeCode(
                code,
                selectedLanguage,
                problem.id,
                false
            );

            if (res.success) {
                toast.success("Code run completed");
                setExecutionResponse(res);
            } else {
                toast.error(res.error || "Failed to run code");
            }

        } catch (error) {
            console.error('Error running code', error);
            toast.error('Error running code');
        }
        finally {
            setIsRunning(false);
        }
    }

    const handleSubmit = async () => {
        if (!problem) return;

        try {
            setIsSubmitting(true);
            setExecutionResponse(null);

            const res = await executeCode(
                code,
                selectedLanguage,
                problem.id,
            );

            if (res.success) {
                toast.success("Code executed successfully");
                setExecutionResponse(res);
                if (onSubmissionSuccess) {
                    onSubmissionSuccess();
                }
            } else {
                toast.error(res.error || "Failed to execute code");
            }

        } catch (error) {
            console.error('Error executing code', error);
            toast.error('Error executing code');
        }
        finally {
            setIsSubmitting(false);
        }
    }

    return {
        selectedLanguage,
        setSelectedLanguage,
        code,
        setCode,
        handleRun,
        handleSubmit,
        isRunning,
        isSubmitting,
        executionResponse,
    }
}