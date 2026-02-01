import { useState, useCallback } from "react";

interface ProductData {
    name: string;
    overview: string;
    url: string;
}

export function useProductParser() {
    const [isParsing, setIsParsing] = useState<Record<number, boolean>>({});
    const [parseError, setParseError] = useState<Record<number, string | null>>({});

    const parseProductUrl = useCallback(async (url: string, index: number, onComplete: (data: ProductData) => void) => {
        if (!url) return;

        setIsParsing(prev => ({ ...prev, [index]: true }));
        setParseError(prev => ({ ...prev, [index]: null }));

        try {
            const response = await fetch("/api/automation/vendor/parse-product-page", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ url }),
            });

            const result = await response.json();

            if (result.success && result.data) {
                onComplete(result.data);
            } else {
                throw new Error(result.error || "Failed to parse product page");
            }
        } catch (error: any) {
            console.error("Error parsing product page:", error);
            setParseError(prev => ({ ...prev, [index]: error.message || "Failed to parse product page" }));
        } finally {
            setIsParsing(prev => ({ ...prev, [index]: false }));
        }
    }, []);

    return { isParsing, parseError, parseProductUrl };
}
