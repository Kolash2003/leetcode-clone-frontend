import { useCallback, useEffect, useState } from "react";
import { getAllSubmissionByCurrentUserForProblem } from "../problems/actions";

export function useSubmissionHistory(id: string) {
    const [submissionHistory, setSubmissionHistory] = useState<any[]>([]);

    const fetchSubmissionHistory = useCallback(async () => {
        try {
            const response = await getAllSubmissionByCurrentUserForProblem(id);
            if (response.success) {
                setSubmissionHistory(response.data);
            }
        } catch (error) {
            console.error('Error fetching submission history:', error);
        }
    }, [id]);

    useEffect(() => {
        fetchSubmissionHistory();
    }, [fetchSubmissionHistory]);

    return {
        submissionHistory,
        fetchSubmissionHistory
    };
}