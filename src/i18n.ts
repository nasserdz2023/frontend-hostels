import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';

export const locales = ['ar', 'fr', 'en'] as const;
export const defaultLocale = 'ar' as const;

export type Locale = (typeof locales)[number];

async function loadMessages(locale: Locale) {
    const modules = [
        'common',
        'auth',
        'nav',
        'hostels',
        'youth_hostels',
        'institutions',
        'locations',
        'settings',
        'notifications',
        'metadata',
    ];

    const messages: Record<string, unknown> = {};

    for (const module of modules) {
        try {
            const moduleMessages = (await import(`./messages/${locale}/${module}.json`)).default as Record<string, unknown>;
            messages[module] = moduleMessages;
        } catch {
            console.warn(`Translation file not found: ${locale}/${module}.json`);
        }
    }

    return messages;
}

export default getRequestConfig(async ({ requestLocale }) => {
    const requested = await requestLocale;
    const locale = hasLocale(locales, requested) ? requested : defaultLocale;

    return {
        locale,
        messages: await loadMessages(locale as Locale),
        onError(error) {
            if (process.env.NODE_ENV !== 'production') {
                console.error(`[i18n] ${error.code}: ${error.message}`);
            }
        },
        getMessageFallback({ key }) {
            return key.split('.').pop() ?? key;
        },
    };
});
