/*!
 * @gcds-core/components v1.7.1 (2026-11-16)
 * https://design-system.canada.ca/
 * (c) Canadian Digital Service - Service numérique canadien
 * @license MIT
 */
export function isSuggestionObject(obj) {
    if (typeof obj !== 'object' || obj === null)
        return false;
    const validKeys = ['value', 'label'];
    const objKeys = Object.keys(obj);
    const hasValidTypes = typeof obj.label === 'string' &&
        (obj.value === undefined || typeof obj.value === 'string');
    const hasOnlyValidKeys = objKeys.every(key => validKeys.includes(key));
    return hasValidTypes && hasOnlyValidKeys;
}
