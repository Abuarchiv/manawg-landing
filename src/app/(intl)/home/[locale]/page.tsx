import { HomePage } from '@/components/landing/HomePage';
import type { Locale } from '@/lib/locale';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
	const { locale } = await params;
	return <HomePage locale={locale as Locale} />; // the layout lets only known languages through
}
