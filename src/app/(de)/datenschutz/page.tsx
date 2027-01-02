import { LegalPage } from '@/components/LegalPage';
import { legalMetadata } from '@/lib/page-metadata';

export const metadata = legalMetadata({
	locale: 'de',
	page: 'privacy',
	title: 'Datenschutzerklärung von ManaWG',
	description:
		'Welche Daten ManaWG verarbeitet, an wen sie übermittelt werden, wie lange sie gespeichert bleiben und welche Rechte du hast.',
});

export default function PrivacyPage() {
	return (
		<LegalPage
			locale="de"
			page="privacy"
			title="Datenschutzerklärung"
			intro={<p className="text-sm text-(--text) mb-8">Stand: 2. Januar 2027</p>}
		>
			{/* 1. Controller */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">1. Verantwortlicher</h2>
				<p>Abubakar Abdi Tube</p>
				<p>
					E-Mail:{' '}
					<a href="mailto:info@manawg.com" className="break-words">
						info@manawg.com
					</a>
				</p>
			</section>

			{/* 2. Data protection officer */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">2. Datenschutzbeauftragter</h2>
				<p>
					ManaWG wird von Abubakar Abdi Tube privat betrieben. Ein Datenschutzbeauftragter ist nicht
					benannt.
				</p>
			</section>

			{/* 3. Who we are */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">3. Wer wir sind</h2>
				<p>
					ManaWG ist eine App für Wohngemeinschaften. Es gibt sie im Browser und als App für
					Android; beide nutzen dasselbe Konto und dieselben Daten. Wir verkaufen keine
					personenbezogenen Daten und schalten keine Werbung. Für die Produktanalyse übermitteln wir
					nur die in Abschnitt 4f beschriebenen Angaben an PostHog Cloud EU. Die Konten, die du zur
					Anmeldung und für deine WG-Mitgliedschaft anlegst, sind davon getrennt; dazu steht mehr in
					Abschnitt 4a. Der Quellcode der App ist als Open Source unter der Apache-Lizenz 2.0
					veröffentlicht.
				</p>
			</section>

			{/* 4. Processing activities */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">4. Verarbeitungstätigkeiten</h2>

				<h3 id="4a" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4a. Konto, Authentifizierung und lokale Daten
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Zweck:</strong> Damit Beiträge deiner WG-Mitgliedschaft zugeordnet werden
						können.
					</li>
					<li>
						<strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. b DSGVO (Erfüllung des
						Nutzungsvertrags)
					</li>
					<li>
						<strong>Anmeldung und lokale Daten:</strong> Du kannst dich mit Google oder mit
						E-Mail-Adresse anmelden, entweder mit Passwort oder mit einem Einmalcode, den wir dir
						per E-Mail schicken. Bei der Google-Anmeldung erhalten wir von Google deine
						E-Mail-Adresse und deinen Namen. Bei der Anmeldung per E-Mail versendet Supabase
						Bestätigungs-E-Mails, Anmeldecodes und E-Mails zum Zurücksetzen des Passworts an deine
						Adresse. Resend übernimmt den Versand; als Absender erscheint noreply@manawg.com.
						Supabase Auth verwaltet die Anmeldung, die Sitzung wird in Cookies gespeichert. Außerdem
						legt die App Daten im lokalen Browserspeicher (Local Storage und IndexedDB) ab; welche,
						steht in Abschnitt 7.
					</li>
					<li>
						<strong>Passwortprüfung:</strong> Wenn du ein Passwort festlegst oder änderst, prüft der
						Server das neue Passwort gegen die Range-API von Have I Been Pwned
						(api.pwnedpasswords.com, Troy Hunt, ausgeliefert über Cloudflare). Dabei werden nur die
						ersten 5 Zeichen des SHA-1-Hashs des Passworts gesendet, mit aktiviertem Padding und
						ohne Kontodaten. Es wird nichts gespeichert. Ist der Dienst nicht erreichbar, gilt das
						Passwort als nicht bekannt.
					</li>
					<li>
						<strong>Speicherdauer:</strong> Kontodaten speichern wir, bis du dein Konto über{' '}
						<em>Einstellungen → Zugang → „Konto löschen“</em> löschst. Lokale Daten bleiben im
						Browser, bis du dessen Speicher manuell löschst, und in der Android-App, bis du dich
						abmeldest oder die App löschst. Nur die Liste ausgeblendeter Mitglieder bleibt auch nach
						dem Abmelden auf dem Gerät, bis du dein Konto in der App löschst oder die App entfernst.
						Im Browser offline vorgemerkte Aktionen samt Belegfotos hält ManaWG bis zu etwa 7 Tage
						vor, bis sie synchronisiert sind.
					</li>
					<li>
						<strong>Empfänger und Auftragsverarbeiter:</strong> Supabase für Anmeldung und
						Datenbankhosting; Resend für den E-Mail-Versand; Have I Been Pwned für die
						Passwortprüfung (siehe Abschnitt 5).
					</li>
					<li>
						<strong>Speicherort und Drittlandübermittlungen:</strong> Supabase speichert Daten in
						Frankfurt am Main (EU). Diese Regionseinstellung schließt weitere Übermittlungen nicht
						aus. Resend, Inc. (USA) erhält beim E-Mail-Versand deine E-Mail-Adresse und den
						Nachrichteninhalt. Die Übermittlung stützt sich auf EU-Standardvertragsklauseln oder das
						EU-US Data Privacy Framework.
					</li>
				</ul>

				<h3 id="4b" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4b. WG-Daten (WG-Name, Mitgliedschaften, Ausgaben, Fixkosten, Putzplan, Einkaufsliste,
					Vorräte, Kalender, Pinnwand, Chat)
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Zweck:</strong> Damit die Organisationsfunktionen deiner WG bereitstehen.
					</li>
					<li>
						<strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. b DSGVO (Erfüllung des
						Nutzungsvertrags)
					</li>
					<li>
						<strong>Speicherdauer:</strong> Gemeinsame WG-Daten bleiben erhalten, solange die WG
						besteht. Wenn ein Mitglied die WG verlässt, werden diese Daten nicht deshalb gelöscht.
						Wird die WG dauerhaft gelöscht, entfernen wir die zugehörigen Daten aus der aktiven
						Datenbank. Löschst du dein Konto und hat noch ein anderes aktives Mitglied der WG ein
						Konto, bleibt dein Anzeigename an den von dir erfassten Ausgaben und Beiträgen stehen,
						damit die übrigen Mitglieder weiter korrekt abrechnen können (Art. 6 Abs. 1 lit. f
						DSGVO). Die Verknüpfung dieser Einträge mit deinem Konto wird entfernt.
					</li>
					<li>
						<strong>Empfänger und Auftragsverarbeiter:</strong> Supabase für das Datenbankhosting.
					</li>
					<li>
						<strong>Speicherort und Drittlandübermittlungen:</strong> Supabase speichert Daten in
						Frankfurt am Main (EU). Diese Regionseinstellung schließt weitere Übermittlungen nicht
						aus.
					</li>
				</ul>

				<h3 id="4c" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4c. Technische Logs und Fehlerdiagnose
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Zweck:</strong> Für einen sicheren, stabilen Betrieb, die Suche nach Fehlern und
						langsamen Abläufen und den Schutz vor Missbrauch.
					</li>
					<li>
						<strong>Android-App:</strong> Lädst du die Datei der App von manawg.com herunter, ist
						das eine gewöhnliche Anfrage an unseren Server, wie der Aufruf einer Seite. Die App
						fragt außerdem bei unserem Server ab, welche Version aktuell ist. In beiden Fällen
						erhält der Server die technischen Angaben jeder Anfrage, etwa die IP-Adresse.
					</li>
					<li>
						<strong>Fehlerberichte der App:</strong> Ist Sentry für die App aktiviert, steht in
						einem Fehlerbericht statt der Fehlermeldung höchstens ein Grund aus einer festen Liste
						(etwa network oder db-timeout), dazu gegebenenfalls ein Fehlercode der Datenbank oder
						des Systems und die betroffene Seite ohne WG-Code. Berichte aus dem Browser enthalten
						außerdem Browser, Betriebssystem, Geräteklasse, ob die App installiert ist, ob die Seite
						maschinell übersetzt wurde und die zuvor aufgerufenen Seiten und Anfragen mit
						bereinigter Adresse. Berichte der Android-App enthalten nur Fehlertyp, Grund, Stelle im
						Programmcode, Zeitpunkt, App-Version, Build-Nummer, Betriebssystem, Geräteklasse und ob
						der Fehler die App beendet oder die Fehlerseite ausgelöst hat. Die IP-Adresse erreicht
						Sentry bei Berichten aus dem Browser und der Android-App mit der Anfrage; die App weist
						Sentry an, sie nicht zu speichern und daraus keinen Ort abzuleiten.
					</li>
					<li>
						<strong>Laufzeitmessung auf dem Server der App:</strong> Ist Sentry für die App
						aktiviert, misst ihr Server bei etwa jeder fünften Anfrage, wie lange sie dauert. Sentry
						erhält dazu die HTTP-Methode, die Route ohne WG-Code, den Status, Zeitpunkt und Dauer
						der einzelnen Schritte, Datenbankabfragen ohne ihre Werte und bei ausgehenden Anfragen
						den Zieldienst, aber weder deine IP-Adresse noch Nutzerangaben.
					</li>
					<li>
						<strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. f DSGVO (unser berechtigtes
						Interesse an einem sicheren und stabilen Betrieb).
					</li>
					<li>
						<strong>Speicherdauer:</strong> Die Fehlereinträge des Webservers (Caddy) auf unserem
						Server werden fortlaufend überschrieben, sobald ihr Speicher etwa 30 MB erreicht. Läuft
						ManaWG vorübergehend bei Vercel, bleiben die Vercel-Logs höchstens 30 Tage gespeichert.
						Wenn Sentry für die jeweilige Bereitstellung aktiviert ist, richtet sich die Löschfrist
						der Fehlerereignisse und Laufzeitmessungen nach dem geltenden Sentry-Tarif.{' '}
						<a
							href="https://docs.sentry.io/security-legal-pii/security/data-retention-periods/"
							target="_blank"
							rel="noopener noreferrer"
						>
							Sentry nennt die Aufbewahrungsfristen je Tarif.
						</a>
					</li>
					<li>
						<strong>Empfänger:</strong> Seit November 2026 laufen die Website, die App und der
						MCP-Server auf einem Server von Oracle Cloud Infrastructure in der Region Frankfurt am
						Main (eu-frankfurt-1). Oracle (Oracle Corporation, Oracle Deutschland) verarbeitet die
						Daten als Auftragsverarbeiter auf Grundlage des Auftragsverarbeitungsvertrags von
						Oracle. Der Webserver Caddy protokolliert dort keine regulären Zugriffe, nur
						fehlgeschlagene Anfragen; ein solcher Eintrag enthält unter anderem IP-Adresse,
						Zeitpunkt, angeforderte Adresse und Browserkennung. Vercel Inc. (USA) hostete ManaWG
						zuvor und kann wieder genutzt werden; dann betreibt Vercel das Hosting und verarbeitet
						die Server-Logs. Wenn Sentry für eine App-Bereitstellung oder für diese Website
						(manawg.com) aktiviert ist, erhält Sentry (Functional Software, Inc.) technische
						Fehlerdaten, etwa Fehlertypen, Stacktraces (Abläufe im Code bis zu einem Fehler) und
						freigegebene Diagnosekennzeichen. Für ManaWG ist als Sentry-Speicherregion die EU
						eingestellt; das schließt weitere Übermittlungen nicht aus. Vor dem Versand werden
						veränderliche Fehlermeldungen, Nutzerangaben, nicht freigegebene Kontextdaten sowie
						Anfrage-Header und -Inhalte entfernt. Anfragepfade werden bereinigt; Werte aus
						URL-Abfragen und Fragmenten, WG-Codes, Kalender-Zugriffstokens und signierte Datei-URLs
						werden unkenntlich gemacht. Die Sentry-Einbindung fügt Fehlerereignissen weder
						Nutzerangaben noch automatisch ermittelte IP-Adressen hinzu. Automatisch erfasste
						Sitzungsdaten sendet sie nicht, Laufzeitmessungen nur vom Server der App. Auf der
						Website werden Abfragewerte und Fragmente aus Seitenadressen entfernt.
					</li>
					<li>
						<strong>Drittlandübermittlung:</strong> Der Server steht in der EU (Frankfurt am Main).
						Da Oracle ein Konzern mit Sitz in den USA ist, schließt das weitere Übermittlungen nicht
						aus; sie stützen sich auf die im Auftragsverarbeitungsvertrag von Oracle vereinbarten
						Garantien. Läuft ManaWG bei Vercel, können Vercel-Logs über Server in den USA laufen;
						EU-Standardvertragsklauseln sind vereinbart.
					</li>
				</ul>

				<h3 id="4d" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4d. Foto-Uploads
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Zweck:</strong> Damit Fotos, die du in der WG-App hochlädst (zum Beispiel für
						die Pinnwand oder als Beleg), gespeichert und angezeigt werden können.
					</li>
					<li>
						<strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. b DSGVO (Erfüllung des
						Nutzungsvertrags).
					</li>
					<li>
						<strong>Speicherdauer:</strong> Fotos in geteilten WG-Inhalten bleiben für aktive
						Mitglieder verfügbar, solange diese Inhalte auf sie verweisen. Wenn ein Mitglied die WG
						verlässt, werden die geteilten Fotos deshalb nicht entfernt. Wird der letzte Verweis auf
						ein Foto entfernt oder die WG gelöscht, sperren wir den Abruf sofort. Ein späterer
						Wartungslauf stößt die physische Löschung an. Eine maximale Frist für die endgültige
						Löschung oder für Anbieter-Backups können wir nicht zusichern.
					</li>
					<li>
						<strong>Empfänger und Auftragsverarbeiter:</strong> Supabase speichert die Fotos in
						einem nicht öffentlichen Dateispeicher (siehe Abschnitt 5). Nur Mitglieder der WG können
						sie abrufen.
					</li>
					<li>
						<strong>Speicherort und Drittlandübermittlungen:</strong> Die Fotos liegen in der Region
						Frankfurt am Main (EU). Diese Regionseinstellung schließt weitere Übermittlungen nicht
						aus.
					</li>
				</ul>

				<p className="mb-3">
					Wenn du die Belegerkennung (OCR, automatische Texterkennung) startest, läuft die Erkennung
					in deinem Browser mit Dateien, die app.manawg.com selbst ausliefert. Das Belegbild und der
					erkannte Text bleiben auf deinem Gerät, bis du die Vorschau öffnest oder den Import
					übernimmst; dann sendet ManaWG die erkannten Daten an die eigene Import-API.
				</p>

				<h3 id="4e" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4e. Rate-Limiting (Missbrauchsschutz)
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Zweck:</strong> Zum Schutz vor automatisierten Anfragen, Erraten von Passwörtern
						(Brute-Force) und anderem Missbrauch. Dafür führen wir Zähler pro IP-Adresse,
						Mitgliedskennung, Konto-Kennung, WG-Kennung oder SHA-256-Hash der eingeladenen
						E-Mail-Adresse.
					</li>
					<li>
						<strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. f DSGVO (unser berechtigtes
						Interesse, die Infrastruktur zu schützen).
					</li>
					<li>
						<strong>Zeitfenster:</strong> Die Zähler laufen in gleitenden Zeitfenstern zwischen
						einer Minute und einem Tag.
					</li>
					<li>
						<strong>Speicherdauer:</strong> Im Produktivbetrieb ist die zusätzliche Upstash-Analyse
						deaktiviert. Die bis zum 30.09.2026 gespeicherten zusätzlichen Analyse-Metadaten wurden
						an diesem Tag gelöscht; zuvor hatten sie keine automatische Ablaufzeit. Die
						Rate-Limit-Zähler verfallen spätestens nach der doppelten Fensterlänge plus einer
						Sekunde, also spätestens 48 Stunden und 1 Sekunde.
					</li>
					<li>
						<strong>Empfänger und Auftragsverarbeiter:</strong> Upstash, Inc. (USA), Redis-Dienst
						der App. Bei IP-basierten Limits erhält der Dienst die ermittelte IP-Adresse ungekürzt
						und ungehasht als Schlüsselwert. Für andere Limits verwenden wir Mitglieds-, Konto- oder
						WG-Kennungen; die eingeladene E-Mail-Adresse wird nur als Hash übermittelt.
					</li>
				</ul>

				<h3 id="4f" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4f. Produktanalyse ohne Analyse-Cookies (PostHog)
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Zweck:</strong> Um ManaWG weiterzuentwickeln, erfassen wir Seitenaufrufe und
						zählen, wie oft eine WG erstellt wird, jemand einer WG beitritt, wie viele Besucher die
						Schritte von der Registrierung bis zur ersten Ausgabe abschließen und wo sie abbrechen,
						welche Funktionen genutzt werden, wie schnell Seiten laden und wie oft Fehlerseiten
						erscheinen. In der Android-App erfassen wir davon nur, was unter „Ereignisse“ für sie
						genannt ist. Auf dieser Website (manawg.com) zählen wir Seitenaufrufe und wie oft jemand
						von hier aus die App oder die Demo öffnet.
					</li>
					<li>
						<strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. f DSGVO (unser berechtigtes
						Interesse, ManaWG weiterzuentwickeln).
					</li>
					<li>
						<strong>Speicherdauer:</strong> Im derzeit genutzten kostenlosen PostHog-Tarif werden
						Analyseereignisse für ein Jahr gespeichert. Löschungsanfragen kannst du an
						info@manawg.com richten.
					</li>
					<li>
						<strong>Empfänger und Auftragsverarbeiter:</strong> PostHog Inc. verarbeitet die Daten
						über PostHog Cloud EU in Frankfurt (eu.i.posthog.com).
					</li>
					<li>
						<strong>Ereignisse:</strong> Im Browser sendet die App nur Seitenaufrufe, je geladener
						Seite einmal deren Ladezeiten ($web_vitals) und die Ereignisse wg_created, wg_joined,
						signup_form_used, google_started, auth_failed, signup_submitted, signup_confirmed,
						login_completed, invite_opened, invite_join_clicked, invite_join_failed,
						first_expense_created, invite_card_shown, invite_card_shared, solo_invite_shared,
						invite_card_dismissed, invite_step_shown, invite_step_shared, invite_step_skipped,
						invite_sheet_shared, invite_share_cancelled, signup_started, first_chore_completed,
						first_shopping_item_added, feature_used, error_shown, pwa_installed, push_enabled und
						prompt_step. Die Android-App sendet nur Aufrufe ihrer Seiten und die Ereignisse
						wg_created, wg_joined, signup_submitted, signup_confirmed, login_completed, auth_failed,
						invite_opened, invite_join_failed, feature_used, error_shown und push_enabled, die
						Website nur Seitenaufrufe und die Ereignisse app_link_clicked und demo_link_clicked.
						Diese Ereignisse beschreiben einen Schritt (etwa eine Registrierung, eine Anmeldung, das
						Öffnen eines Einladungslinks oder die erste in der App sichtbare Ausgabe einer WG) und
						tragen keine Angaben zur Person. Zusätzliche Eigenschaften sind bei invite_join_failed
						und auth_failed der Fehlercode (etwa invite_expired), der aus Kleinbuchstaben, Ziffern
						und Unterstrichen besteht; sonst wird other gesendet; bei auth_failed auch der Schritt
						der Anmeldung (etwa google oder password); bei solo_invite_shared und
						invite_sheet_shared die Eigenschaft method mit share oder copy und bei
						invite_card_shared und invite_step_shared die Eigenschaft method mit share, copy,
						whatsapp oder qr; bei feature_used der Bereich (etwa expenses) und die Aktion (create,
						update, delete oder complete), nie der Inhalt; bei prompt_step, ob Benachrichtigungen
						oder die Installation angeboten wurden und was mit dem Angebot geschah (etwa shown oder
						dismissed); bei error_shown die Stelle der Fehlerseite (etwa wg-expenses) und bei
						$web_vitals die Messwerte LCP, CLS, INP und FCP. Andere Ereignisse und zusätzliche
						Angaben, die App-Funktionen übergeben, werden vor dem Senden entfernt.
					</li>
					<li>
						<strong>Mitgesendete Angaben:</strong> Jedes Ereignis enthält eine Ereigniskennung
						(UUID), den Zeitpunkt, die Projektkennung, eine technische Zuordnungskennung, den
						Hostnamen, den Seitenpfad und die Browserkennung; die Android-App nennt statt der
						Browserkennung nur ihren Namen, ihre Version und das Betriebssystem. In der App ersetzen
						Platzhalter die WG-Codes und Einladungstokens im Seitenpfad. Die App sendet zusätzlich
						Betriebssystem, Geräteklasse, eingestellte Sprache, App-Version und ob sie im Browser,
						installiert oder als Android-App läuft, im Browser auch dessen Namen. Website und App im
						Browser senden zusätzlich die Domain der verweisenden Seite (etwa www.google.com), nie
						deren vollständige Adresse. Bei app_link_clicked und demo_link_clicked sendet die
						Website die feste Kennung des Knopfs (etwa hero_create). Enthält die aufgerufene Adresse
						die Angaben utm_source, utm_medium oder ref (etwa aus einem Verzeichniseintrag oder
						einem geteilten Link), senden Website und App im Browser deren Wert mit, aber nur, wenn
						er aus höchstens 40 Buchstaben, Ziffern, Punkten, Bindestrichen oder Unterstrichen
						besteht; andere Werte werden verworfen. Die App sendet Domain und Werte nur beim ersten
						Seitenaufruf und bei den Schritten rund um Anmeldung, WG-Gründung, Einladung und erste
						Einträge. Gemeint sind nur von ManaWG selbst vergebene Kampagnenkennungen (etwa der Name
						eines Verzeichnisses), keine persönlichen Angaben. Im Browser werden diese Angaben nur
						im Arbeitsspeicher der geöffneten Seite gehalten (kein Cookie, kein lokaler Speicher);
						bei PostHog werden sie wie die übrigen Ereignisdaten gespeichert (siehe Speicherdauer).
						Die IP-Adresse erreicht PostHog mit der Anfrage.
					</li>
					<li>
						<strong>Verarbeitungsregion und Drittlandübermittlungen:</strong> PostHog Cloud EU in
						Frankfurt. Diese Regionseinstellung schließt weitere Übermittlungen nicht aus.
					</li>
				</ul>
				<p className="mb-3">
					Die Produktanalyse läuft ohne Analyse-Cookies und speichert dafür nichts im lokalen
					Browserspeicher oder auf dem Handy. Nur für die Ereignisse signup_confirmed und
					login_completed setzt die App nach dem Klick auf den Bestätigungslink oder nach der
					Anmeldung über Google ein technisches Einmal-Cookie (siehe Abschnitt 7). ManaWG erstellt
					keine Analyseprofile; automatische Klickerfassung, Sitzungsaufzeichnungen und Umfragen
					sind nicht aktiviert. Namen, E-Mail-Adressen, WG-Namen, WG-Codes, Nachrichten, Einkaufs-
					und Finanzdaten werden nicht übertragen. Für die Auswertung kann PostHog aus IP-Adresse,
					Browserkennung und Domain eine täglich wechselnde Kennung bilden. Schutzfunktionen des
					Browsers oder Inhaltsblocker können die Analyse im Browser verhindern; ManaWG funktioniert
					dann weiter.
				</p>

				<h3 id="4g" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4g. Push-Benachrichtigungen
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Zweck:</strong> Damit du Hinweise auf neue WG-Ereignisse wie Ausgaben, Aufgaben
						oder Nachrichten erhältst, wenn du Benachrichtigungen einschaltest.
					</li>
					<li>
						<strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. a DSGVO (deine Einwilligung über
						die Abfrage des Browsers oder des Handys). Du kannst sie jederzeit in ManaWG, im Browser
						oder in den Einstellungen des Handys widerrufen.
					</li>
					<li>
						<strong>Verarbeitete Daten:</strong> Die vom Browser erzeugte Push-Adresse, deren
						Schlüssel, die Browserkennung (User-Agent) des Geräts und der Text der Benachrichtigung.
						In der Android-App tritt an die Stelle von Adresse und Schlüsseln eine Gerätekennung,
						die Google für die App vergibt.
					</li>
					<li>
						<strong>Speicherdauer:</strong> Bis du Benachrichtigungen ausschaltest, die WG verlässt
						oder dein Konto löschst.
					</li>
					<li>
						<strong>Empfänger:</strong> Der Push-Dienst des Browser- oder Betriebssystemherstellers
						(z. B. Google, Apple oder Mozilla) stellt die Nachricht an dein Gerät zu. Bei der
						Android-App ist das Firebase Cloud Messaging von Google.
					</li>
					<li>
						<strong>Drittlandübermittlung:</strong> Möglich, da diese Push-Dienste Server in den USA
						nutzen können.
					</li>
				</ul>

				<h3 id="4h" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4h. Verbundene KI-Assistenten
				</h3>
				<p className="mb-3">
					Das ist freiwillig und aus, solange du nicht selbst einen Assistenten verbindest. Die
					offizielle Instanz (app.manawg.com) bietet es in der App unter Einstellungen, Zugang an,
					zusammen mit der Adresse des ManaWG-MCP-Servers.
				</p>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Zweck:</strong> Damit ein KI-Assistent deiner Wahl (z. B. Claude oder ChatGPT)
						in deinem Auftrag deine WG-Daten lesen und ändern kann, etwa um Fälliges aufzulisten
						oder einen Eintrag auf die Einkaufsliste zu setzen.
					</li>
					<li>
						<strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. a DSGVO (deine Einwilligung auf der
						Zustimmungsseite der App, die du erlauben oder ablehnen kannst). Du kannst sie jederzeit
						widerrufen, indem du den Assistenten trennst.
					</li>
					<li>
						<strong>Ablauf der Verbindung:</strong> Der Assistent startet eine Anmeldung per OAuth.
						Die App zeigt eine Zustimmungsseite mit dem Namen des Assistenten, der Adresse, von der
						die Anfrage kommt, und deiner E-Mail-Adresse. Erlaubst du es, handelt der Assistent als
						dein Konto in allen deinen WGs: Er kann Ausgaben, Einkaufsliste, Vorräte, Putzplan,
						Pinnwand, Chat und Kalender lesen und ändern. Eine ganze WG löschen oder dein Konto
						ändern kann er nicht. Supabase Auth führt die Autorisierung durch und speichert die
						Freigabe (Assistent, Datum und ausgestellte Anmeldesitzungen).
					</li>
					<li>
						<strong>MCP-Server:</strong> Der Assistent erreicht ManaWG über den ManaWG-MCP-Server
						(mcp.manawg.com), der auf demselben Hosting läuft wie die App (siehe Abschnitt 4c). Er
						prüft das Zugriffstoken deiner Anmeldung und leitet jede Anfrage an die App weiter, die
						dieselben Mitgliedschaftsprüfungen anwendet wie bei dir. Der Server selbst speichert
						keine WG-Daten.
					</li>
					<li>
						<strong>Empfänger:</strong> Der Anbieter des Assistenten, den du wählst (z. B. Anthropic
						oder OpenAI), erhält, was der Assistent aus deinen WGs liest, auch Einträge und
						Nachrichten deiner Mitbewohner, und verarbeitet es nach seinen eigenen Bedingungen und
						seiner Datenschutzerklärung. ManaWG hat darauf keinen Einfluss. Verbinde einen
						Assistenten nur, wenn du das akzeptierst.
					</li>
					<li>
						<strong>Trennen:</strong> In der App unter Einstellungen, Zugang, ist jeder verbundene
						Assistent aufgelistet und lässt sich trennen. Seine Anmeldesitzungen enden dann und er
						kann deine Daten nicht mehr lesen oder ändern. Daten, die der Anbieter schon erhalten
						hat, bleiben bei ihm.
					</li>
				</ul>
			</section>

			{/* 5. Recipients and processors */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">
					5. Empfänger und Auftragsverarbeiter
				</h2>
				<p className="mb-2">Folgende Dienste erhalten Daten für die jeweils genannten Zwecke:</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>
						<strong>Supabase</strong>: verwaltet Anmeldungen und hostet die Postgres-Datenbank sowie
						den Dateispeicher für Fotos in Frankfurt am Main (EU).
					</li>
					<li>
						<strong>Resend, Inc.</strong> (USA): versendet im Produktivbetrieb die von Supabase Auth
						ausgelösten Bestätigungs-E-Mails, Anmeldecodes und E-Mails zum Zurücksetzen des
						Passworts sowie die eigenen E-Mails der App (Einladungen, Willkommens- und
						Einrichtungshinweise, die Nachricht über neue Mitbewohner, Zahlungserinnerungen,
						Monatsabrechnung, Nachrichten zu Auszug und Kontolöschung sowie bis zu zwei
						Erinnerungen, Mitbewohner einzuladen, solange du allein in deiner WG bist
						(abbestellbar)). Absender ist noreply@manawg.com (siehe Abschnitt 4a). Die Übermittlung
						stützt sich auf EU-Standardvertragsklauseln oder das EU-US Data Privacy Framework.
					</li>
					<li>
						<strong>Oracle (Oracle Corporation, Oracle Deutschland)</strong>: hostet seit November
						2026 die Website, die App und den MCP-Server auf einem Server der Oracle Cloud
						Infrastructure in Frankfurt am Main (EU); dabei entstehen Server-Logs (siehe Abschnitt
						4c). Grundlage ist der Auftragsverarbeitungsvertrag von Oracle.
					</li>
					<li>
						<strong>Vercel Inc.</strong> (USA): hostete ManaWG zuvor und wird nur bei einer Rückkehr
						zu Vercel wieder eingesetzt; dann entstehen dort Server-Logs. Ein
						Auftragsverarbeitungsvertrag und EU-Standardvertragsklauseln liegen vor.
					</li>
					<li>
						<strong>Upstash, Inc.</strong> (USA): führt die Redis-basierten Zähler für den
						Missbrauchsschutz (pro IP-Adresse oder Kennung, siehe Abschnitt 4e).
					</li>
					<li>
						<strong>PostHog Inc.</strong>: verarbeitet die Produktanalyse über PostHog Cloud EU in
						Frankfurt am Main (siehe Abschnitt 4f).
					</li>
					<li>
						<strong>Sentry (Functional Software, Inc.)</strong>: untersucht technische Fehler und
						misst Laufzeiten auf dem Server der App, wenn Sentry für die jeweilige
						App-Bereitstellung aktiviert ist (siehe Abschnitt 4c).{' '}
						<a href="https://sentry.io/privacy/" target="_blank" rel="noopener noreferrer">
							Datenschutzhinweise von Sentry
						</a>{' '}
						und{' '}
						<a href="https://sentry.io/legal/dpa/" target="_blank" rel="noopener noreferrer">
							offizielles Data Processing Addendum
						</a>
						. Das Data Processing Addendum (Auftragsverarbeitungsvertrag) wurde am 30.09.2026
						abgeschlossen.
					</li>
					<li>
						<strong>Have I Been Pwned (Troy Hunt)</strong>: prüft über die Range-API, ob ein neues
						Passwort in bekannten Datenlecks vorkommt; erhält nur die ersten 5 Zeichen des
						SHA-1-Hashs, ausgeliefert über Cloudflare (siehe Abschnitt 4a).
					</li>
				</ul>
			</section>

			{/* 6. No advertising and no advertising profiles */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">
					6. Keine Werbung und keine Werbeprofile
				</h2>
				<p>
					ManaWG enthält <strong>keine Werbung</strong>, <strong>kein Google Analytics</strong> und
					keine Social-Media-Tracker. Wir verwenden Daten nicht für Werbung und verfolgen dich nicht
					über verschiedene Websites hinweg. Die in Abschnitt 4f beschriebene Produktanalyse ohne
					Analyse-Cookies dient der Weiterentwicklung von ManaWG; dafür werden keine Analyseprofile
					angelegt. Die Konten für Anmeldung und WG-Mitgliedschaft sind davon getrennt; sie sind in
					Abschnitt 4a beschrieben.
				</p>
			</section>

			{/* 7. Cookies & local storage */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">
					7. Cookies und lokaler Browser-Speicher
				</h2>
				<p>
					Für die Anmeldung bei Supabase verwendet ManaWG Cookies. Wenn du in der App eine Sprache
					wählst, speichert das Cookie manawg_locale diese Wahl ein Jahr lang; mit „System“ wird es
					entfernt. Das Cookie manawg_signed_in ist ein Hinweis ohne Inhalt, dass eine Sitzung
					besteht. Beim Zurücksetzen des Passworts setzt ManaWG außerdem für 10 Minuten das
					HttpOnly-Cookie manawg_password_recovery. Nach der Bestätigung eines Kontos und nach einer
					Anmeldung über /auth/callback setzt ManaWG für 2 Minuten das technische Cookie
					manawg_funnel. Es enthält nur den Schrittnamen (signup_confirmed oder login_completed),
					keine Kennung; die App liest es einmal, löscht es sofort und sendet daraufhin das
					entsprechende Ereignis (siehe Abschnitt 4f). Im lokalen Browserspeicher (
					<strong>Local Storage</strong> und <strong>IndexedDB</strong>) liegen WG-Zuordnungen,
					Formularentwürfe, offline vorgemerkte Aktionen einschließlich Belegfotos (bis zu etwa 7
					Tage, bis sie synchronisiert sind) sowie Anzeige- und Ausblendeinstellungen. Wenn du den
					Browser-Speicher löschst, werden auch diese lokalen Daten entfernt; noch nicht
					synchronisierte Einträge gehen dabei verloren.
				</p>
				<p className="mt-3">
					Die Website manawg.com setzt nur Einstellungen, die du selbst auslöst oder die der Anzeige
					dienen; sie enthalten keine Kennung und dienen nicht der Verfolgung. Wenn du den
					Sprachlink anklickst oder von der Seite der anderen Sprache auf eine Sprachseite
					wechselst, speichert das Cookie manawg_locale deine Wahl ein Jahr lang (Pfad /,
					SameSite=Lax); es trägt denselben Namen wie das Sprach-Cookie der App, wird aber für
					manawg.com getrennt gesetzt und nicht mit app.manawg.com geteilt. Schließt du den Hinweis
					auf eine andere Sprache, merkt sich das Cookie manawg_hint das, bis du den Browser
					schließt. Im Local Storage und im Session Storage legt die Website nichts ab.
				</p>
				<p className="mt-3">
					Die Android-App speichert auf dem Gerät die Anmeldung, die zuletzt geöffnete WG und welche
					Mitglieder du ausgeblendet hast. Legst du nach dem Antippen einer Einladung erst ein Konto
					an, merkt sie sich die Einladung dafür höchstens eine Stunde. Für die Fehlerberichte
					(Abschnitt <a href="#4c">4c</a>) und die Produktanalyse (Abschnitt <a href="#4f">4f</a>)
					speichert sie nichts auf dem Gerät.
				</p>
			</section>

			{/* 8. Data subject rights */}
			<section>
				<h2 id="rechte" className="text-lg font-semibold text-(--text) mb-2">
					8. Deine Rechte (Betroffenenrechte)
				</h2>
				<p className="mb-2">Du kannst folgende Rechte uns gegenüber geltend machen:</p>
				<ul className="list-disc pl-5 space-y-1">
					<li>
						<strong>Art. 15 DSGVO</strong>: Auskunft über deine gespeicherten Daten
					</li>
					<li>
						<strong>Art. 16 DSGVO</strong>: Berichtigung unrichtiger Daten
					</li>
					<li>
						<strong>Art. 17 DSGVO</strong>: Löschung. Du kannst dein Konto jederzeit löschen. Wähle
						dazu <em>Einstellungen → Zugang → „Konto löschen“</em>. Dabei werden deine Anmeldedaten
						entfernt und du verlässt alle WGs. Daten einer WG, in der kein anderes aktives Mitglied
						ein Konto hat, werden aus der aktiven Datenbank entfernt; zugehörige Fotos siehe
						Abschnitt <a href="#4d">4d</a>. In den übrigen WGs bleibt dein Anzeigename an deinen
						bisherigen Beiträgen stehen (siehe Abschnitt <a href="#4b">4b</a>). Wer in der WG Admin
						ist, kann sie über <em>Einstellungen → Zugang → „WG dauerhaft löschen“</em>{' '}
						unwiderruflich entfernen. Dann werden alle Mitglieder, Ausgaben, Listen, Aufgaben und
						Pinnwand-Beiträge der WG aus der aktiven Datenbank entfernt. Der Abruf zugehöriger
						Bilder wird sofort gesperrt; die physische Löschung folgt später (siehe Abschnitt{' '}
						<a href="#4d">4d</a>
						). Du kannst eine weitergehende Löschung per E-Mail an{' '}
						<a href="mailto:info@manawg.com" className="break-words">
							info@manawg.com
						</a>{' '}
						beantragen.
					</li>
					<li>
						<strong>Art. 18 DSGVO</strong>: Einschränkung der Verarbeitung
					</li>
					<li>
						<strong>Art. 20 DSGVO</strong>: Datenübertragbarkeit
					</li>
					<li>
						<strong>Art. 21 DSGVO</strong>: Widerspruch gegen Verarbeitungen auf Grundlage von Art.
						6 Abs. 1 lit. f DSGVO aus Gründen, die sich aus deiner besonderen Situation ergeben, zum
						Beispiel bei Logs oder Rate-Limiting
					</li>
					<li>
						<strong>Art. 77 DSGVO</strong>: Beschwerde bei der zuständigen Aufsichtsbehörde:
						<br />
						<strong>
							Der Hessische Beauftragte für Datenschutz und Informationsfreiheit (HBDI)
						</strong>
						<br />
						Gustav-Stresemann-Ring 1, 65189 Wiesbaden
						<br />
						<a
							href="https://datenschutz.hessen.de"
							target="_blank"
							rel="noopener noreferrer"
							className="break-words"
						>
							https://datenschutz.hessen.de
						</a>
					</li>
				</ul>
				<p className="mt-2">
					Anfragen an:{' '}
					<a href="mailto:info@manawg.com" className="break-words">
						info@manawg.com
					</a>
				</p>
				<p className="mt-2">
					Wir beantworten deinen Antrag ohne unangemessene Verzögerung und spätestens binnen eines
					Monats. Bei komplexen Anträgen oder einer großen Zahl von Anfragen können wir diese Frist
					um bis zu zwei weitere Monate verlängern. Über die Verlängerung und ihre Gründe
					informieren wir dich innerhalb des ersten Monats (Art. 12 Abs. 3 DSGVO). Diese
					Antwortfrist ist keine Zusage, dass alle Daten innerhalb eines Monats physisch gelöscht
					werden; bei Fotos gilt insbesondere die Beschreibung in Abschnitt <a href="#4d">4d</a>.
					Gesetzliche Löschpflichten bleiben unberührt.
				</p>
				<p className="mt-2">
					Wenn wir Daten auf Grundlage deiner Einwilligung verarbeiten, kannst du deine Einwilligung
					jederzeit mit Wirkung für die Zukunft widerrufen. Der Widerruf berührt die Rechtmäßigkeit
					der Verarbeitung vor dem Widerruf nicht (Art. 7 Abs. 3 DSGVO). Für Push-Benachrichtigungen
					siehe Abschnitt <a href="#4g">4g</a>.
				</p>
			</section>

			{/* Account deletion, linked from the app */}
			<section>
				<h2 id="konto-loeschen" className="text-lg font-semibold text-(--text) mb-2">
					Konto löschen
				</h2>
				<ul className="list-disc pl-5 space-y-1">
					<li>
						<strong>In der Android-App:</strong> „WG und Konto“ öffnen und „Konto löschen“ wählen.
						Bist du in keiner WG, steht es auf der Seite mit deinen WGs.
					</li>
					<li>
						<strong>Im Browser:</strong> <em>Einstellungen → Zugang → „Konto löschen“</em>.
					</li>
					<li>
						<strong>Ohne Anmeldung:</strong> Schreib von der E-Mail-Adresse deines Kontos an{' '}
						<a href="mailto:info@manawg.com" className="break-words">
							info@manawg.com
						</a>
						.
					</li>
				</ul>
				<p className="mt-2">
					Gelöscht werden deine Anmeldedaten, deine Mitgliedschaften, deine Push-Adressen und WGs,
					in denen kein anderes aktives Mitglied ein Konto hat, samt allen Einträgen und Salden. In
					den übrigen WGs bleiben deine Einträge mit deinem Anzeigenamen stehen, damit die
					Abrechnung stimmt (siehe Abschnitt <a href="#4b">4b</a>).
				</p>
			</section>

			{/* 9. No automated decision-making */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">
					9. Keine automatisierte Entscheidungsfindung / Profiling
				</h2>
				<p>
					Wir treffen keine automatisierten Entscheidungen im Sinne von Art. 22 DSGVO und führen
					kein Profiling durch. Wir verwenden deine Daten für die in dieser Erklärung beschriebenen
					Zwecke.
				</p>
			</section>

			{/* 10. Obligation to provide data */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">
					10. Pflicht zur Bereitstellung der Daten
				</h2>
				<p>
					Du bist weder gesetzlich noch vertraglich verpflichtet, personenbezogene Daten
					bereitzustellen (Art. 13 Abs. 2 lit. e DSGVO). Ohne Anmeldung (mit Google oder mit
					E-Mail-Adresse und Passwort oder E-Mail-Code) sowie ohne Anzeigenamen kannst du die App
					allerdings nicht nutzen.
				</p>
			</section>

			{/* 11. Updates */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">
					11. Aktualisierungen dieser Erklärung
				</h2>
				<p>
					Wenn sich die Datenverarbeitung ändert, können wir diese Datenschutzerklärung
					aktualisieren. Über wesentliche Änderungen informieren wir dich per E-Mail oder in der
					App. Das Datum der letzten Aktualisierung steht oben auf dieser Seite.
				</p>
			</section>
		</LegalPage>
	);
}
