/*!
 * @gcds-core/components v1.7.1 (2026-11-16)
 * https://design-system.canada.ca/
 * (c) Canadian Digital Service - Service numérique canadien
 * @license MIT
 */
import { expect } from "@playwright/test";
import { test } from "../../../../tests/base.visual";
/**
 * Visual regression tests
 *
 * Baselines live in __screenshots__/gcds-breadcrumbs-item.visual.ts/.
 * To update baselines after an intentional visual change, trigger the
 * "Update visual snapshots" workflow in GitHub Actions on your branch.
 *
 * gcds-breadcrumbs-item only renders correctly inside its gcds-breadcrumbs
 * parent, so the variant wraps it accordingly. Its sole prop is href.
 */
test.describe('gcds-breadcrumbs-item', () => {
    test('default', async ({ page }) => {
        // Screenshot just the component, not the surrounding preview chrome
        await expect(page.locator('[data-variant="default"] .preview-component')).toHaveScreenshot('default.png');
    });
});
