import componentManifest from '../routing/versioned/component-manifest.json';
import versionConfig from '../routing/versioned/version-config.json';
import { routes, supportedLocales, type Locale } from '../i18n/config';
import { getPathParts } from './i18n';

// URL segment for each component tab. The use case tab has none.
const COMPONENT_TABS = ['', 'design', 'code'];

export interface UnavailableComponent {
  name: string;
  version: string;
  availableFrom: string;
  latestContentPath: string;
  latestHref: string;
}

const section = versionConfig.sections.find(
  ({ routeKey }) => routeKey === 'components',
);

const compareVersions = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true });

// First version with the component. Rules use the English slug, even for French pages.
const getAvailableFrom = (englishSlug: string): string | undefined => {
  const rules: Record<string, { availableFrom?: string }> =
    section?.itemVersionRules ?? {};

  return rules[englishSlug]?.availableFrom;
};

/**
 * Get the notice details if the component isn't in the requested version.
 * @param slugPath e.g. "components/1.7.0/tag/design" (no locale)
 */
export function getUnavailableComponent(
  slugPath: string,
  locale: Locale,
): UnavailableComponent | undefined {
  const [sectionSlug, version, slug, tab = '', ...rest] =
    getPathParts(slugPath);

  if (
    sectionSlug !== routes.components[locale] ||
    !section?.versions.includes(version) ||
    !COMPONENT_TABS.includes(tab) ||
    rest.length > 0
  ) {
    return undefined;
  }

  const item = componentManifest.items.find(
    ({ slug: s }) => s[locale] === slug,
  );
  const availableFrom = item && getAvailableFrom(item.slug.en);

  if (!item || !availableFrom || compareVersions(version, availableFrom) >= 0) {
    return undefined;
  }

  const latestVersion = [...section.versions].sort(compareVersions).at(-1);

  return {
    name: item.label[locale],
    version,
    availableFrom,
    latestContentPath: `${latestVersion}/${locale}/${slug}`,
    latestHref: `/${[locale, sectionSlug, slug, tab].filter(Boolean).join('/')}/`,
  };
}

/** All pages that show the notice. */
export function getUnavailableComponentPaths(): Array<{
  locale: Locale;
  slugParts: string[];
}> {
  return supportedLocales.flatMap(locale =>
    (section?.versions ?? []).flatMap(version =>
      componentManifest.items.flatMap(item =>
        COMPONENT_TABS.map(tab => ({
          locale,
          slugParts: [
            routes.components[locale],
            version,
            item.slug[locale],
            tab,
          ].filter(Boolean),
        })).filter(({ slugParts }) =>
          getUnavailableComponent(slugParts.join('/'), locale),
        ),
      ),
    ),
  );
}
