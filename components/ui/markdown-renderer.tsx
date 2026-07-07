"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "./button";

interface MarkdownRendererProps {
    content?: string;
    className?: string;
}

export function MarkdownRenderer({ content = "", className = "" }: MarkdownRendererProps) {
    if (!content) return null;

    // Helper to render inline formatting (bold, italic, inline code)
    const renderInline = (text: string) => {
        // Simple tokenization for inline formatting
        // We will scan for **bold**, *italic*, `code`
        const parts: React.ReactNode[] = [];
        let currentIndex = 0;

        // Regex matching **bold**, *italic*, `code`
        const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`|https?:\/\/\S+)/g;
        let match;

        while ((match = regex.exec(text)) !== null) {
            const matchIndex = match.index;
            const matchText = match[0];

            // Add plain text before match
            if (matchIndex > currentIndex) {
                parts.push(text.substring(currentIndex, matchIndex));
            }

            if (matchText.startsWith("**") && matchText.endsWith("**")) {
                parts.push(
                    <strong key={matchIndex} className="font-bold text-foreground">
                        {matchText.slice(2, -2)}
                    </strong>
                );
            } else if (matchText.startsWith("*") && matchText.endsWith("*")) {
                parts.push(
                    <em key={matchIndex} className="italic">
                        {matchText.slice(1, -1)}
                    </em>
                );
            } else if (matchText.startsWith("`") && matchText.endsWith("`")) {
                parts.push(
                    <code
                        key={matchIndex}
                        className="px-1.5 py-0.5 rounded bg-muted font-mono text-sm text-amber-600 dark:text-amber-400 border border-border"
                    >
                        {matchText.slice(1, -1)}
                    </code>
                );
            } else if (matchText.startsWith("http")) {
                parts.push(
                    <a
                        key={matchIndex}
                        href={matchText}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline hover:text-primary/80 transition-colors"
                    >
                        {matchText}
                    </a>
                );
            }

            currentIndex = regex.lastIndex;
        }

        if (currentIndex < text.length) {
            parts.push(text.substring(currentIndex));
        }

        return parts.length > 0 ? parts : text;
    };

    // Parse Markdown by block elements (code blocks, headings, lists, tables, paragraphs)
    const blocks: React.ReactNode[] = [];
    const lines = content.split("\n");
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];

        // 1. Code Block: ```lang
        if (line.trim().startsWith("```")) {
            const lang = line.trim().substring(3) || "code";
            const codeLines: string[] = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith("```")) {
                codeLines.push(lines[i]);
                i++;
            }
            const codeContent = codeLines.join("\n");
            blocks.push(
                <CodeBlock key={`code-${i}`} code={codeContent} language={lang} />
            );
            i++; // skip closing ```
            continue;
        }

        // 2. Heading: #, ##, ###, ####
        if (line.startsWith("#")) {
            const level = line.match(/^#+/)?.[0].length || 1;
            const text = line.replace(/^#+\s*/, "");
            const headingClasses =
                level === 1
                    ? "text-3xl font-extrabold text-foreground border-b pb-2 mb-4 mt-6"
                    : level === 2
                    ? "text-2xl font-bold text-foreground border-b pb-1.5 mb-3 mt-5"
                    : level === 3
                    ? "text-xl font-semibold text-foreground mb-2 mt-4"
                    : "text-lg font-medium text-foreground mb-2 mt-3";

            const HeadingTag = `h${Math.min(level, 6)}` as React.ElementType;

            blocks.push(
                <HeadingTag key={`h-${i}`} className={headingClasses}>
                    {renderInline(text)}
                </HeadingTag>
            );
            i++;
            continue;
        }

        // 3. Blockquote: > text
        if (line.trim().startsWith(">")) {
            const quoteLines: string[] = [];
            while (i < lines.length && lines[i].trim().startsWith(">")) {
                quoteLines.push(lines[i].trim().replace(/^>\s*/, ""));
                i++;
            }
            blocks.push(
                <blockquote
                    key={`quote-${i}`}
                    className="border-l-4 border-amber-500 bg-amber-500/5 px-4 py-3 rounded-r my-4 text-muted-foreground italic font-sans"
                >
                    {quoteLines.map((ql, idx) => (
                        <p key={idx} className="not-last:mb-2">
                            {renderInline(ql)}
                        </p>
                    ))}
                </blockquote>
            );
            continue;
        }

        // 4. Bullet list: - item or * item
        if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
            const listItems: string[] = [];
            while (
                i < lines.length &&
                (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
            ) {
                listItems.push(lines[i].trim().substring(2));
                i++;
            }
            blocks.push(
                <ul key={`ul-${i}`} className="list-disc list-inside space-y-1.5 my-4 pl-4 text-foreground">
                    {listItems.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                            {renderInline(item)}
                        </li>
                    ))}
                </ul>
            );
            continue;
        }

        // 5. Ordered list: 1. item
        if (/^\d+\.\s/.test(line.trim())) {
            const listItems: string[] = [];
            while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
                listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
                i++;
            }
            blocks.push(
                <ol key={`ol-${i}`} className="list-decimal list-inside space-y-1.5 my-4 pl-4 text-foreground">
                    {listItems.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                            {renderInline(item)}
                        </li>
                    ))}
                </ol>
            );
            continue;
        }

        // 6. Tables: | col1 | col2 |
        if (line.trim().startsWith("|") && i + 1 < lines.length && lines[i + 1].trim().includes("|---")) {
            const headerCols = line
                .split("|")
                .map((c) => c.trim())
                .filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
            
            i += 2; // skip header and delimiter lines
            
            const rows: string[][] = [];
            while (i < lines.length && lines[i].trim().startsWith("|")) {
                const cells = lines[i]
                    .split("|")
                    .map((c) => c.trim())
                    .filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
                rows.push(cells);
                i++;
            }

            blocks.push(
                <div key={`table-${i}`} className="overflow-x-auto my-6 border border-border rounded-lg">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="bg-muted border-b border-border">
                                {headerCols.map((col, idx) => (
                                    <th key={idx} className="px-4 py-3 font-semibold text-foreground">
                                        {renderInline(col)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, rowIdx) => (
                                <tr key={rowIdx} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                                    {row.map((cell, cellIdx) => (
                                        <td key={cellIdx} className="px-4 py-2.5 text-muted-foreground font-mono">
                                            {renderInline(cell)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
            continue;
        }

        // 7. Empty line
        if (line.trim() === "") {
            i++;
            continue;
        }

        // 8. Normal Paragraph
        blocks.push(
            <p key={`p-${i}`} className="text-foreground leading-relaxed not-last:mb-4">
                {renderInline(line)}
            </p>
        );
        i++;
    }

    return <div className={`font-mono text-sm leading-relaxed ${className}`}>{blocks}</div>;
}

// Sub-component for code blocks
function CodeBlock({ code, language }: { code: string; language: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative border border-border rounded-lg my-5 overflow-hidden shadow-sm bg-zinc-950 dark:bg-zinc-950">
            <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800 text-xs font-mono text-zinc-400">
                <span className="uppercase font-semibold tracking-wider text-amber-500">{language}</span>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleCopy}
                    className="h-7 w-7 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors"
                >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
            </div>
            <pre className="p-4 overflow-x-auto text-xs leading-relaxed text-zinc-100 font-mono">
                <code>{code}</code>
            </pre>
        </div>
    );
}
