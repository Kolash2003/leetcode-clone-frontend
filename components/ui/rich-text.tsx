"use client";

import { MarkdownRenderer } from "./markdown-renderer";

interface RichTextProps {
    content?: string;
    className?: string;
}

const HTML_RE = /<[a-z][\s\S]*>/i;

export function isHtmlContent(content?: string) {
    return !!content && HTML_RE.test(content);
}

export function RichText({ content = "", className = "" }: RichTextProps) {
    if (!content) return null;

    if (isHtmlContent(content)) {
        return (
            <div
                className={`rich-text ${className}`}
                dangerouslySetInnerHTML={{ __html: content }}
            />
        );
    }

    return <MarkdownRenderer content={content} className={className} />;
}
