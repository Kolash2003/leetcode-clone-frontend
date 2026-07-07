'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, FileText, Lightbulb } from 'lucide-react';
import SubmissionHistory from './submit-history';
import { MarkdownRenderer } from '@/components/ui/markdown-renderer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export const ProblemTabs = ({ problem, submissionHistory }: any) => {
    // Parse hints into list of sequential hints
    const parseHints = (hintsString?: string) => {
        if (!hintsString) return [];
        // Split by lines starting with "Hint X:" or numbered lists, or double newlines
        const items = hintsString
            .split(/(?:^|\n)(?:Hint\s*\d+[:\-]?|Hint\s*[:\-]?|\d+\.\s+)/gi)
            .map(item => item.trim())
            .filter(Boolean);
        
        if (items.length === 0) {
            return [hintsString.trim()];
        }
        return items;
    };

    const hintsList = parseHints(problem?.hints);

    return (
        <Card>
            <CardContent className="p-3">
                <Tabs defaultValue="submissions" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="submissions" className="flex items-center gap-2">
                            <Trophy className="h-4 w-4" />
                            Submissions
                        </TabsTrigger>
                        <TabsTrigger value="editorial" className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Editorial
                        </TabsTrigger>
                        <TabsTrigger value="hints" className="flex items-center gap-2">
                            <Lightbulb className="h-4 w-4" />
                            Hints
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="submissions" className="p-6">
                        <div className="text-center py-8 text-muted-foreground">
                            <SubmissionHistory submissions={submissionHistory} />
                        </div>
                    </TabsContent>

                    <TabsContent value="editorial" className="p-6">
                        {problem?.editorial ? (
                            <div className="space-y-4">
                                <h3 className="text-base font-bold text-foreground flex items-center gap-2 border-b border-border pb-2.5">
                                    <FileText className="h-5 w-5 text-primary" />
                                    Official Editorial Solution
                                </h3>
                                <MarkdownRenderer content={problem.editorial} />
                            </div>
                        ) : (
                            <div className="text-center py-12 text-muted-foreground font-mono text-sm">
                                Editorial not available yet.
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="hints" className="p-6">
                        {hintsList.length > 0 ? (
                            <div className="space-y-4">
                                <h3 className="text-base font-bold text-foreground flex items-center gap-2 border-b border-border pb-2.5">
                                    <Lightbulb className="h-5 w-5 text-amber-500 fill-amber-500/10" />
                                    Expandable Hints
                                </h3>
                                <Accordion type="single" collapsible className="w-full space-y-3.5 mt-2">
                                    {hintsList.map((hint, idx) => (
                                        <AccordionItem key={idx} value={`hint-${idx + 1}`} className="border border-border rounded-lg bg-muted/10 overflow-hidden">
                                            <AccordionTrigger className="text-sm font-semibold px-4 py-3.5 hover:no-underline hover:bg-muted/30 transition-colors flex justify-between items-center w-full">
                                                <span className="flex items-center gap-2 text-foreground font-semibold">
                                                    Hint {idx + 1}
                                                </span>
                                            </AccordionTrigger>
                                            <AccordionContent className="px-5 py-4 border-t border-border bg-muted/5">
                                                <MarkdownRenderer content={hint} />
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            </div>
                        ) : (
                            <div className="text-center py-12 text-muted-foreground font-mono text-sm">
                                No hints available for this problem.
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
};
