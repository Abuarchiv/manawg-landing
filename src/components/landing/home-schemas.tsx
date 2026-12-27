import { JsonLd } from '@/components/JsonLd';
import { HOME_COPY } from '@/content/home';
import { APP_ORIGIN } from '@/lib/app-origin';
import { getAppUrl } from '@/lib/app-url';
import { APP_LOCALES, LANGUAGES, type Locale } from '@/lib/locale';
import { schemaIds } from '@/lib/schema-ids';

/** SoftwareApplication and FAQPage of the home page in the given language. */
export function HomeSchemas({ locale }: { locale: Locale }) {
	const dict = HOME_COPY[locale];
	const ids = schemaIds();
	const faqSchema = {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: dict.faq.map(([question, answer]) => ({
			'@type': 'Question',
			name: question,
			acceptedAnswer: { '@type': 'Answer', text: answer },
		})),
	};
	// Only on the home page: the app is a separate product on its own origin.
	const softwareApplicationSchema = {
		'@context': 'https://schema.org',
		'@type': 'SoftwareApplication',
		'@id': ids.app,
		name: 'ManaWG',
		publisher: { '@id': ids.organisation },
		description: dict.schema.description,
		url: APP_ORIGIN,
		applicationCategory: 'LifestyleApplication',
		operatingSystem: 'Web, Android',
		inLanguage: APP_LOCALES.map((l) => LANGUAGES[l].tag),
		featureList: dict.schema.featureList,
		isAccessibleForFree: true,
		browserRequirements: dict.schema.browserRequirements,
		image: `${getAppUrl()}/og-${locale}.jpg`,
		offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
	};
	return (
		<>
			<JsonLd data={softwareApplicationSchema} />
			<JsonLd data={faqSchema} />
		</>
	);
}
