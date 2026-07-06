/**
 * Auto-Detection Cleanup Utilities
 * Recursively cleans AI output by removing empty/placeholder values
 */

/** Values that indicate "no detection" — these get removed from output */
const EMPTY_VALUES = new Set<string | null | undefined>([
    'None', 'none', 'N/A', 'n/a', 'Unknown', 'unknown',
    'Not specified', 'not specified', 'Not analyzed', 'not analyzed',
    'Standard', 'standard', 'Standard palette', 'moderate',
    '', null, undefined
]);

/**
 * Recursively cleans an object by removing empty values.
 * This enables true "auto-detection" — only fields with real content appear.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const cleanupEmptyValues = (obj: any, isTopLevel = true): any => {
    if (obj === null || obj === undefined) return undefined;

    // Handle arrays
    if (Array.isArray(obj)) {
        const cleaned = obj
            .map((item) => cleanupEmptyValues(item, false))
            .filter((item) => item !== undefined && item !== null);

        if (cleaned.length === 0 && !isTopLevel) return undefined;
        return cleaned;
    }

    // Handle objects
    if (typeof obj === 'object') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const cleaned: Record<string, any> = {};
        let hasContent = false;

        for (const [key, value] of Object.entries(obj)) {
            const preserveKeys = ['id', 'start', 'end', 'prompt', 'description', 'action'];

            if (preserveKeys.includes(key)) {
                cleaned[key] = value;
                hasContent = true;
                continue;
            }

            const cleanedValue = cleanupEmptyValues(value, false);

            if (cleanedValue !== undefined) {
                cleaned[key] = cleanedValue;
                hasContent = true;
            }
        }

        if (!hasContent && !isTopLevel) return undefined;
        return cleaned;
    }

    // Handle strings — check if it's an "empty" value
    if (typeof obj === 'string') {
        if (EMPTY_VALUES.has(obj) || EMPTY_VALUES.has(obj.trim())) {
            return undefined;
        }
        return obj;
    }

    // Handle numbers, booleans — keep them
    return obj;
};

/**
 * Apply cleanup to scene data while preserving essential fields.
 * This is the main function that makes the output truly "auto-detected".
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const cleanupScene = (scene: any): any => {
    const essentialFields = {
        id: scene.id,
        start: scene.start,
        end: scene.end,
        prompt: scene.prompt,
        description: scene.description,
    };

    const cleanedScene = cleanupEmptyValues(scene, true);
    return { ...cleanedScene, ...essentialFields };
};
