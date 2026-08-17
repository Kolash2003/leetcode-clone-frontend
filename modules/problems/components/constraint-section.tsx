export function ConstraintsSection({ constraints }: any) {
    if (!constraints) return null;

    const isHtml = /<[a-z][\s\S]*>/i.test(constraints);

    return (
        <div>
            <h3 className="font-semibold text-lg mb-3">Constraints:</h3>
            {isHtml ? (
                <div
                    className="rich-text bg-muted p-4 rounded-lg"
                    dangerouslySetInnerHTML={{ __html: constraints }}
                />
            ) : (
                <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-sm text-muted-foreground whitespace-pre-wrap">{constraints}</pre>
                </div>
            )}
        </div>
    );
}