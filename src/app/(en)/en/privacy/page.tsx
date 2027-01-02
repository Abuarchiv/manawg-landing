import { LegalPage } from '@/components/LegalPage';
import { legalMetadata } from '@/lib/page-metadata';
import { TEXT_LINK } from '@/lib/text-link';

export const metadata = legalMetadata({
	locale: 'en',
	page: 'privacy',
	title: 'ManaWG privacy policy',
	description:
		'Privacy policy of ManaWG: what data the app and website process, who it is passed to, how long it is kept and which rights you have under the GDPR.',
});

export default function PrivacyPage() {
	return (
		<LegalPage
			locale="en"
			page="privacy"
			title="Privacy policy"
			intro=<p className="text-sm text-(--text) mb-8">
				Last updated: 2 January 2027. This is a convenience translation. Only the{' '}
				<a href="/datenschutz" hrefLang="de" lang="de" className={TEXT_LINK}>
					German version
				</a>{' '}
				is legally binding.
			</p>
		>
			{/* 1. Controller */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">1. Controller</h2>
				<p>Abubakar Abdi Tube</p>
				<p>
					Email:{' '}
					<a href="mailto:info@manawg.com" className="break-words">
						info@manawg.com
					</a>
				</p>
			</section>

			{/* 2. Data protection officer */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">2. Data protection officer</h2>
				<p>
					ManaWG is run privately by Abubakar Abdi Tube. No data protection officer has been
					appointed.
				</p>
			</section>

			{/* 3. Who we are */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">3. Who we are</h2>
				<p>
					ManaWG is an app for shared flats (WGs, or Wohngemeinschaften). It runs in the browser and
					as an app for Android; both use the same account and the same data. We do not sell
					personal data and we do not show ads. For product analytics we send only the details
					described in section 4f to PostHog Cloud EU. The accounts you create to sign in and to be
					a member of your flat are separate from this; section 4a has more on them. The app’s
					source code is published as open source under the Apache License 2.0.
				</p>
			</section>

			{/* 4. Processing activities */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">4. Processing activities</h2>

				<h3 id="4a" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4a. Account, authentication and local data
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Purpose:</strong> So that contributions can be assigned to your flat membership.
					</li>
					<li>
						<strong>Legal basis:</strong> Art. 6(1)(b) GDPR (performance of the contract of use)
					</li>
					<li>
						<strong>Sign-in and local data:</strong> You can sign in with Google, or with an email
						address and either a password or a one-time code sent by email. With Google sign-in we
						receive your email address and name from Google. With email sign-in, Supabase sends
						confirmation emails, sign-in codes and password-reset emails to your address. Resend
						delivers them; the sender appears as noreply@manawg.com. Supabase Auth manages sign-in,
						and the session is stored in cookies. In addition, the app stores data in the browser’s
						local storage (Local Storage and IndexedDB); section 7 lists what.
					</li>
					<li>
						<strong>Password check:</strong> When you set or change a password, the server checks
						the new password against the Have I Been Pwned range API (api.pwnedpasswords.com, Troy
						Hunt, served through Cloudflare). Only the first 5 characters of the password’s SHA-1
						hash are sent, with padding switched on and no account data. Nothing is stored, and if
						the service cannot be reached the password counts as not known.
					</li>
					<li>
						<strong>Retention:</strong> We keep account data until you delete your account under{' '}
						<em>Settings → Access → Delete account</em>. Local data stays in the browser until you
						clear its storage manually, and in the Android app until you sign out or delete the app.
						Only the list of members you have hidden stays on the device after you sign out, until
						you delete your account in the app or remove the app. Actions queued offline in the
						browser, including receipt photos, are kept for up to about 7 days until they are
						synced.
					</li>
					<li>
						<strong>Recipients and processors:</strong> Supabase for sign-in and database hosting;
						Resend for sending email; Have I Been Pwned for the password check (see section 5).
					</li>
					<li>
						<strong>Storage location and transfers to third countries:</strong> Supabase stores data
						in Frankfurt am Main (EU). This region setting does not rule out further transfers.
						Resend, Inc. (USA) receives your email address and the message content when an email is
						sent. The transfer relies on EU standard contractual clauses or the EU-US Data Privacy
						Framework.
					</li>
				</ul>

				<h3 id="4b" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4b. Flat data (flat name, memberships, expenses, fixed costs, cleaning rota, shopping
					list, supplies, calendar, noticeboard, chat)
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Purpose:</strong> So that the organisation features of your flat are available.
					</li>
					<li>
						<strong>Legal basis:</strong> Art. 6(1)(b) GDPR (performance of the contract of use)
					</li>
					<li>
						<strong>Retention:</strong> Shared flat data is kept for as long as the flat exists.
						When a member leaves the flat, this data is not deleted for that reason. If the flat is
						deleted permanently, we remove the related data from the active database. If you delete
						your account and another active member of the flat has an account, your display name
						remains on the expenses and contributions you recorded, so that the remaining members
						can keep settling up correctly (Art. 6(1)(f) GDPR). The link between these entries and
						your account is removed.
					</li>
					<li>
						<strong>Recipients and processors:</strong> Supabase for database hosting.
					</li>
					<li>
						<strong>Storage location and transfers to third countries:</strong> Supabase stores data
						in Frankfurt am Main (EU). This region setting does not rule out further transfers.
					</li>
				</ul>

				<h3 id="4c" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4c. Technical logs and error diagnostics
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Purpose:</strong> For secure, stable operation, finding errors and slow
						processes, and protection against misuse.
					</li>
					<li>
						<strong>Android app:</strong> Downloading the app’s file from manawg.com is a normal
						request to our server, like opening a page. The app also asks our server which version
						is current. In both cases the server receives the technical details of any request, such
						as the IP address.
					</li>
					<li>
						<strong>Error reports from the app:</strong> If Sentry is enabled for the app, an error
						report carries at most a reason from a fixed list (for example network or db-timeout)
						instead of the error message, along with an error code of the database or the system
						where there is one and the affected page without the flat code. Reports from the browser
						also contain the browser, operating system, device class, whether the app is installed,
						whether the page was machine translated, and the pages and requests opened before, with
						cleaned addresses. Reports from the Android app contain only the error type, reason,
						position in the program code, time, app version, build number, operating system, device
						class and whether the error ended the app or brought up the error page. With reports
						from the browser and the Android app, the IP address reaches Sentry with the request;
						the app instructs Sentry not to store it and not to derive a place from it.
					</li>
					<li>
						<strong>Timing on the app’s server:</strong> If Sentry is enabled for the app, its
						server measures for about one in five requests how long they take. For this, Sentry
						receives the HTTP method, the route without the flat code, the status, the time and
						duration of each step, database queries without their values and, for outgoing requests,
						the service they go to, but neither your IP address nor user details.
					</li>
					<li>
						<strong>Legal basis:</strong> Art. 6(1)(f) GDPR (our legitimate interest in secure and
						stable operation).
					</li>
					<li>
						<strong>Retention:</strong> The error entries of the web server (Caddy) on our server
						are overwritten continuously once their storage reaches about 30 MB. If ManaWG
						temporarily runs at Vercel, Vercel logs are kept for 30 days at most. If Sentry is
						enabled for the deployment in question, the deletion period for error events and timings
						depends on the applicable Sentry plan.{' '}
						<a
							href="https://docs.sentry.io/security-legal-pii/security/data-retention-periods/"
							target="_blank"
							rel="noopener noreferrer"
						>
							Sentry lists the retention periods for each plan.
						</a>
					</li>
					<li>
						<strong>Recipients:</strong> Since November 2026 the website, the app and the MCP server
						run on a server of Oracle Cloud Infrastructure in the Frankfurt am Main region
						(eu-frankfurt-1). Oracle (Oracle Corporation, Oracle Deutschland) processes the data as
						a processor under Oracle’s data processing agreement. The web server Caddy does not log
						regular requests there, only failed ones; such an entry includes the IP address, time,
						requested address and browser identifier. Vercel Inc. (USA) hosted ManaWG before and may
						be used again; in that case Vercel provides the hosting and processes the server logs.
						If Sentry is enabled for an app deployment or for this website (manawg.com), Sentry
						(Functional Software, Inc.) receives technical error data, such as error types, stack
						traces (the sequence of code leading up to an error) and approved diagnostic
						identifiers. For ManaWG, the EU is set as the Sentry storage region; this does not rule
						out further transfers. Before anything is sent, variable error messages, user details,
						context data that has not been approved, and request headers and bodies are removed.
						Request paths are cleaned; values from URL queries and fragments, flat codes, calendar
						access tokens and signed file URLs are made unrecognisable. The Sentry integration adds
						neither user details nor automatically detected IP addresses to error events. It does
						not send automatically collected session data, and it sends timings only from the app’s
						server. On the website, query values and fragments are removed from page addresses.
					</li>
					<li>
						<strong>Transfer to third countries:</strong> The server is located in the EU (Frankfurt
						am Main). As Oracle is a group headquartered in the USA, this does not rule out further
						transfers; they rely on the safeguards agreed in Oracle’s data processing agreement. If
						ManaWG runs at Vercel, Vercel logs may be routed through servers in the USA; EU standard
						contractual clauses are in place.
					</li>
				</ul>

				<h3 id="4d" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4d. Photo uploads
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Purpose:</strong> So that photos you upload in the flat app (for example for the
						noticeboard or as a receipt) can be stored and displayed.
					</li>
					<li>
						<strong>Legal basis:</strong> Art. 6(1)(b) GDPR (performance of the contract of use).
					</li>
					<li>
						<strong>Retention:</strong> Photos in shared flat content stay available to active
						members for as long as that content refers to them. When a member leaves the flat, the
						shared photos are therefore not removed. When the last reference to a photo is removed
						or the flat is deleted, we block access straight away. A later maintenance run triggers
						the physical deletion. We cannot promise a maximum period for final deletion or for
						provider backups.
					</li>
					<li>
						<strong>Recipients and processors:</strong> Supabase stores the photos in non-public
						file storage (see section 5). Only members of the flat can retrieve them.
					</li>
					<li>
						<strong>Storage location and transfers to third countries:</strong> The photos are held
						in the Frankfurt am Main (EU) region. This region setting does not rule out further
						transfers.
					</li>
				</ul>

				<p className="mb-3">
					If you start text recognition of a screenshot in the import (OCR), recognition runs in
					your browser with files that app.manawg.com serves itself. The screenshot and the
					recognised text stay on your device until you open the preview or confirm the import; then
					ManaWG sends the recognised data to its own import API.
				</p>

				<h3 id="4e" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4e. Rate limiting (protection against misuse)
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Purpose:</strong> To protect against automated requests, password guessing
						(brute force) and other misuse. For this we keep counters per IP address, membership ID,
						account ID, WG ID or a SHA-256 hash of the invited email address.
					</li>
					<li>
						<strong>Legal basis:</strong> Art. 6(1)(f) GDPR (our legitimate interest in protecting
						the infrastructure).
					</li>
					<li>
						<strong>Time windows:</strong> The counters run in sliding time windows between one
						minute and one day.
					</li>
					<li>
						<strong>Retention:</strong> In production, the additional Upstash analytics are switched
						off. The additional analytics metadata stored up to 30 September 2026 was deleted on
						that day; before then it had no automatic expiry. Rate-limit counters expire at most
						twice the window length plus one second after they are created, that is at most 48 hours
						and 1 second.
					</li>
					<li>
						<strong>Recipients and processors:</strong> Upstash, Inc. (USA), the app’s Redis
						service. For IP-based limits, the service receives the detected IP address in full,
						neither truncated nor hashed, as a key. For other limits we use membership, account or
						WG IDs; the invited email address is sent only as a hash.
					</li>
				</ul>

				<h3 id="4f" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4f. Product analytics without analytics cookies (PostHog)
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Purpose:</strong> To develop ManaWG further, we record page views and count how
						often a flat is created, someone joins a flat, how many visitors complete the steps from
						sign-up to the first expense and where they stop, which features are used, how fast
						pages load and how often error pages appear. In the Android app we record only what is
						named for it under “Events”. On this website (manawg.com) we count page views and how
						often someone opens the app or the demo from here.
					</li>
					<li>
						<strong>Legal basis:</strong> Art. 6(1)(f) GDPR (our legitimate interest in developing
						ManaWG further).
					</li>
					<li>
						<strong>Retention:</strong> On the free PostHog plan currently in use, analytics events
						are kept for one year. You can send deletion requests to info@manawg.com.
					</li>
					<li>
						<strong>Recipients and processors:</strong> PostHog Inc. processes the data via PostHog
						Cloud EU in Frankfurt (eu.i.posthog.com).
					</li>
					<li>
						<strong>Events:</strong> In the browser, the app sends only page views, the loading
						times of each loaded page once ($web_vitals) and the events wg_created, wg_joined,
						signup_form_used, google_started, auth_failed, signup_submitted, signup_confirmed,
						login_completed, invite_opened, invite_join_clicked, invite_join_failed,
						first_expense_created, invite_card_shown, invite_card_shared, solo_invite_shared,
						invite_card_dismissed, invite_step_shown, invite_step_shared, invite_step_skipped,
						invite_sheet_shared, invite_share_cancelled, signup_started, first_chore_completed,
						first_shopping_item_added, feature_used, error_shown, pwa_installed, push_enabled and
						prompt_step. The Android app sends only views of its pages and the events wg_created,
						wg_joined, signup_submitted, signup_confirmed, login_completed, auth_failed,
						invite_opened, invite_join_failed, feature_used, error_shown and push_enabled; the
						website sends only page views and the events app_link_clicked and demo_link_clicked.
						These events describe a step (for example a sign-up, a sign-in, opening an invitation
						link or the first expense of a flat that the app shows) and carry no details about the
						person. Additional properties are, for invite_join_failed and auth_failed, the error
						code (for example invite_expired), which consists of lowercase letters, digits and
						underscores; otherwise other is sent; for auth_failed also the sign-in step (for example
						google or password); for solo_invite_shared and invite_sheet_shared, method is share or
						copy; for invite_card_shared and invite_step_shared, method is share, copy, whatsapp or
						qr; for feature_used, the area (for example expenses) and the action (create, update,
						delete or complete), never the content; for prompt_step, whether notifications or the
						installation were offered and what became of the offer (for example shown or dismissed);
						for error_shown, the place of the error page (for example wg-expenses); and for
						$web_vitals, the measured values LCP, CLS, INP and FCP. Other events, and extra details
						passed on by app features, are removed before sending.
					</li>
					<li>
						<strong>Details sent along:</strong> Every event contains an event identifier (UUID),
						the time, the project identifier, a technical assignment identifier, the hostname, the
						page path and the browser identifier; instead of the browser identifier, the Android app
						gives only its name, its version and the operating system. In the app, placeholders
						replace flat codes and invitation tokens in the page path. The app also sends the
						operating system, device class, selected language, app version and whether it runs in
						the browser, installed or as the Android app, and in the browser also the browser’s
						name. The website and the app in the browser also send the domain of the referring page
						(for example www.google.com), never its full address. With app_link_clicked and
						demo_link_clicked the website sends the fixed id of the button (for example
						hero_create). If the address that was opened contains utm_source, utm_medium or ref (for
						example from a directory listing or a shared link), the website and the app in the
						browser send their values, but only if each consists of at most 40 letters, digits,
						dots, hyphens or underscores; other values are discarded. The app sends the domain and
						these values only with the first page view and with the steps around signing in,
						creating a flat, inviting and the first entries. Only campaign identifiers assigned by
						ManaWG itself are meant (for example the name of a directory), not personal details. In
						the browser these values are only held in the memory of the open page (no cookie, no
						local storage); at PostHog they are stored like the other event data (see retention
						period). The IP address reaches PostHog with the request.
					</li>
					<li>
						<strong>Processing region and transfers to third countries:</strong> PostHog Cloud EU in
						Frankfurt. This region setting does not rule out further transfers.
					</li>
				</ul>
				<p className="mb-3">
					Product analytics runs without analytics cookies and stores nothing in the browser’s local
					storage or on the phone for this purpose. Only for the events signup_confirmed and
					login_completed, the app sets a technical one-time cookie after you follow the
					confirmation link or sign in with Google (see section 7). ManaWG does not build analytics
					profiles; automatic click capture, session recordings and surveys are not enabled. Names,
					email addresses, flat names, flat codes, messages, shopping data and financial data are
					not sent. For its analysis, PostHog may form an identifier that changes daily from the IP
					address, browser identifier and domain. Browser protection features or content blockers
					can prevent the analytics in the browser; ManaWG keeps working in that case.
				</p>

				<h3 id="4g" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4g. Push notifications
				</h3>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Purpose:</strong> So that you receive alerts about new flat events such as
						expenses, tasks or messages if you switch on notifications.
					</li>
					<li>
						<strong>Legal basis:</strong> Art. 6(1)(a) GDPR (your consent, given through the prompt
						of the browser or the phone). You can withdraw it at any time in ManaWG, in the browser
						or in the phone’s settings.
					</li>
					<li>
						<strong>Data processed:</strong> The push address generated by the browser, its keys,
						the browser’s User-Agent string and the text of the notification. In the Android app, a
						device identifier that Google issues for the app takes the place of the address and
						keys.
					</li>
					<li>
						<strong>Retention:</strong> Until you switch off notifications, leave the flat or delete
						your account.
					</li>
					<li>
						<strong>Recipients:</strong> The push service of the browser or operating system vendor
						(for example Google, Apple or Mozilla) delivers the message to your device. For the
						Android app this is Firebase Cloud Messaging by Google.
					</li>
					<li>
						<strong>Transfer to third countries:</strong> Possible, because these push services may
						use servers in the USA.
					</li>
				</ul>

				<h3 id="4h" className="text-base font-semibold text-(--text) mb-2 mt-4">
					4h. Connected AI assistants
				</h3>
				<p className="mb-3">
					This is optional and off unless you connect an assistant yourself. The official instance
					(app.manawg.com) offers it in the app under Settings, Access, together with the address of
					the ManaWG MCP server.
				</p>
				<ul className="list-disc pl-5 space-y-1 mb-3">
					<li>
						<strong>Purpose:</strong> So that an AI assistant you choose (for example Claude or
						ChatGPT) can read and change your flat data on your behalf, for example to list what is
						due or to add an item to the shopping list.
					</li>
					<li>
						<strong>Legal basis:</strong> Art. 6(1)(a) GDPR (your consent on the consent page of the
						app, which you can allow or decline). You can withdraw it at any time by disconnecting
						the assistant.
					</li>
					<li>
						<strong>How the connection works:</strong> The assistant starts a sign-in with OAuth.
						The app shows a consent page with the name of the assistant, the address it asks from
						and your email address. If you allow it, the assistant acts as your account in all your
						flats: it can read and change expenses, the shopping list, supplies, the cleaning rota,
						the noticeboard, chat and calendar. It cannot delete a whole flat or change your
						account. Supabase Auth runs the authorization and stores the grant (the assistant, the
						date and the issued sign-in sessions).
					</li>
					<li>
						<strong>MCP server:</strong> The assistant reaches ManaWG through the ManaWG MCP server
						(mcp.manawg.com), which runs on the same hosting as the app (see section 4c). It checks
						the access token of your sign-in and forwards each request to the app, which applies the
						same membership checks as for you. The server itself stores no flat data.
					</li>
					<li>
						<strong>Recipients:</strong> The provider of the assistant you choose (for example
						Anthropic or OpenAI) receives what the assistant reads from your flats, including
						entries and messages of your flatmates, and processes it under its own terms and privacy
						policy. ManaWG does not control that processing. Connect an assistant only if you accept
						this.
					</li>
					<li>
						<strong>Disconnecting:</strong> In the app under Settings, Access, every connected
						assistant is listed and can be disconnected. Its sign-in sessions end then and it can no
						longer read or change your data. Data the provider has already received stays with it.
					</li>
				</ul>
			</section>

			{/* 5. Recipients and processors */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">5. Recipients and processors</h2>
				<p className="mb-2">
					The following services receive data for the purposes stated in each case:
				</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>
						<strong>Supabase</strong>: manages sign-ins and hosts the Postgres database and the file
						storage for photos in Frankfurt am Main (EU).
					</li>
					<li>
						<strong>Resend, Inc.</strong> (USA): in production, sends the confirmation, sign-in code
						and password-reset emails triggered by Supabase Auth and the app’s own emails
						(invitations, welcome and set-up notes, the message about a new flatmate, payment
						reminders, the monthly statement, messages about moving out and deleting an account, and
						up to two reminders to invite flatmates while you are the only one in your flat (you can
						unsubscribe)). The sender is noreply@manawg.com (see section 4a). The transfer relies on
						EU standard contractual clauses or the EU-US Data Privacy Framework.
					</li>
					<li>
						<strong>Oracle (Oracle Corporation, Oracle Deutschland)</strong>: has hosted the
						website, the app and the MCP server since November 2026 on a server of Oracle Cloud
						Infrastructure in Frankfurt am Main (EU); server logs are generated in the process (see
						section 4c). The basis is Oracle’s data processing agreement.
					</li>
					<li>
						<strong>Vercel Inc.</strong> (USA): hosted ManaWG before and is used again only if
						ManaWG returns to Vercel; server logs are then generated there. A data processing
						agreement and EU standard contractual clauses are in place.
					</li>
					<li>
						<strong>Upstash, Inc.</strong> (USA): runs the Redis-based counters for protection
						against misuse (per IP address or identifier, see section 4e).
					</li>
					<li>
						<strong>PostHog Inc.</strong>: processes product analytics via PostHog Cloud EU in
						Frankfurt am Main (see section 4f).
					</li>
					<li>
						<strong>Sentry (Functional Software, Inc.)</strong>: investigates technical errors and
						measures timings on the app’s server if Sentry is enabled for the app deployment in
						question (see section 4c). See{' '}
						<a href="https://sentry.io/privacy/" target="_blank" rel="noopener noreferrer">
							Sentry’s privacy notices
						</a>{' '}
						and the{' '}
						<a href="https://sentry.io/legal/dpa/" target="_blank" rel="noopener noreferrer">
							official Data Processing Addendum
						</a>
						. The Data Processing Addendum (a data processing agreement) was concluded on 30
						September 2026.
					</li>
					<li>
						<strong>Have I Been Pwned (Troy Hunt)</strong>: checks through its range API whether a
						new password appears in known data breaches; receives only the first 5 characters of the
						SHA-1 hash, served through Cloudflare (see section 4a).
					</li>
				</ul>
			</section>

			{/* 6. No advertising and no advertising profiles */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">
					6. No advertising and no advertising profiles
				</h2>
				<p>
					ManaWG contains <strong>no advertising</strong>, <strong>no Google Analytics</strong> and
					no social media trackers. We do not use data for advertising and we do not track you
					across different websites. The product analytics without analytics cookies described in
					section 4f serves to develop ManaWG further; no analytics profiles are created for it. The
					accounts for sign-in and flat membership are separate from this; they are described in
					section 4a.
				</p>
			</section>

			{/* 7. Cookies & local storage */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">
					7. Cookies and local browser storage
				</h2>
				<p>
					ManaWG uses cookies for sign-in with Supabase. If you choose a language in the app, a
					cookie named manawg_locale stores that choice for one year; with “System”, it is removed.
					The cookie manawg_signed_in is a hint without content that a session exists. During a
					password reset, ManaWG also sets the HttpOnly cookie manawg_password_recovery for 10
					minutes. After an account is confirmed and after a sign-in via /auth/callback, ManaWG sets
					the technical cookie manawg_funnel for 2 minutes. It contains only the step name
					(signup_confirmed or login_completed), no identifier; the app reads it once, deletes it
					immediately and then sends the matching event (see section 4f). The browser’s local
					storage (<strong>Local Storage</strong> and <strong>IndexedDB</strong>) holds flat
					assignments, form drafts, actions queued offline including receipt photos (kept for up to
					about 7 days until they are synced), and display and dismissal settings. If you clear the
					browser storage, this local data is removed as well; entries that have not been synced yet
					are discarded with it.
				</p>
				<p className="mt-3">
					The website manawg.com sets only settings that you trigger yourself or that serve display;
					they contain no identifier and are not used for tracking. If you click the language link
					or arrive at a language page from its counterpart page, a cookie named manawg_locale
					stores your choice for one year (path /, SameSite=Lax); it has the same name as the app’s
					language cookie but is set separately for manawg.com and is not shared with
					app.manawg.com. If you close the offer of another language, the cookie manawg_hint keeps
					it closed until you close the browser. The website stores nothing in local storage or in
					session storage.
				</p>
				<p className="mt-3">
					The Android app stores on the device your sign-in, the flat you opened last and which
					members you have hidden. If you tap an invitation and first create an account, it
					remembers the invitation for that, for one hour at most. For error reports (section{' '}
					<a href="#4c">4c</a>) and product analytics (section <a href="#4f">4f</a>) it stores
					nothing on the device.
				</p>
			</section>

			{/* 8. Data subject rights */}
			<section>
				<h2 id="rechte" className="text-lg font-semibold text-(--text) mb-2">
					8. Your rights (data subject rights)
				</h2>
				<p className="mb-2">You can assert the following rights against us:</p>
				<ul className="list-disc pl-5 space-y-1">
					<li>
						<strong>Art. 15 GDPR</strong>: access to the data we hold about you
					</li>
					<li>
						<strong>Art. 16 GDPR</strong>: rectification of inaccurate data
					</li>
					<li>
						<strong>Art. 17 GDPR</strong>: erasure. You can delete your account at any time. Choose{' '}
						<em>Settings → Access → Delete account</em>. This removes your sign-in details and you
						leave all flats. Data of a flat in which no other active member has an account is
						removed from the active database; for the related photos see section{' '}
						<a href="#4d">4d</a>. In all other flats, your display name remains on your earlier
						contributions (see section <a href="#4b">4b</a>). The flat’s admin can remove it
						irrevocably under <em>Settings → Access → Delete flat permanently</em>. All members,
						expenses, lists, tasks and noticeboard posts of the flat are then removed from the
						active database. Access to the related images is blocked straight away; the physical
						deletion follows later (see section <a href="#4d">4d</a>
						). You can request more extensive deletion by emailing{' '}
						<a href="mailto:info@manawg.com" className="break-words">
							info@manawg.com
						</a>
						.
					</li>
					<li>
						<strong>Art. 18 GDPR</strong>: restriction of processing
					</li>
					<li>
						<strong>Art. 20 GDPR</strong>: data portability
					</li>
					<li>
						<strong>Art. 21 GDPR</strong>: objection to processing based on Art. 6(1)(f) GDPR on
						grounds relating to your particular situation, for example for logs or rate limiting
					</li>
					<li>
						<strong>Art. 77 GDPR</strong>: complaint to the competent supervisory authority:
						<br />
						<strong>
							<span lang="de">
								Der Hessische Beauftragte für Datenschutz und Informationsfreiheit
							</span>{' '}
							(HBDI), the Hessian Commissioner for Data Protection and Freedom of Information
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
					Requests to:{' '}
					<a href="mailto:info@manawg.com" className="break-words">
						info@manawg.com
					</a>
				</p>
				<p className="mt-2">
					We will answer your request without undue delay and at the latest within one month. For
					complex requests or a large number of requests, we may extend this period by up to two
					further months. We will tell you about the extension and the reasons for it within the
					first month (Art. 12(3) GDPR). This response period is not a promise that all data will be
					physically deleted within one month; for photos in particular, the description in section{' '}
					<a href="#4d">4d</a> applies. Statutory deletion obligations remain unaffected.
				</p>
				<p className="mt-2">
					Where we process data on the basis of your consent, you can withdraw your consent at any
					time with effect for the future. Withdrawal does not affect the lawfulness of processing
					carried out before it (Art. 7(3) GDPR). For push notifications, see section{' '}
					<a href="#4g">4g</a>.
				</p>
			</section>

			{/* Account deletion, linked from the app */}
			<section>
				<h2 id="delete-account" className="text-lg font-semibold text-(--text) mb-2">
					Delete your account
				</h2>
				<ul className="list-disc pl-5 space-y-1">
					<li>
						<strong>In the Android app:</strong> open “Flat and account” and choose “Delete
						account”. If you are not in a flat, it is on the page with your flats.
					</li>
					<li>
						<strong>In the browser:</strong> <em>Settings → Access → Delete account</em>.
					</li>
					<li>
						<strong>Without signing in:</strong> write to{' '}
						<a href="mailto:info@manawg.com" className="break-words">
							info@manawg.com
						</a>{' '}
						from the email address of your account.
					</li>
				</ul>
				<p className="mt-2">
					This deletes your sign-in details, your memberships, your push addresses and flats in
					which no other active member has an account, including all entries and balances. In all
					other flats, your entries stay with your display name so that the accounts add up (see
					section <a href="#4b">4b</a>).
				</p>
			</section>

			{/* 9. No automated decision-making */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">
					9. No automated decision-making / profiling
				</h2>
				<p>
					We do not make automated decisions within the meaning of Art. 22 GDPR and we do not carry
					out profiling. We use your data for the purposes described in this policy.
				</p>
			</section>

			{/* 10. Obligation to provide data */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">10. Obligation to provide data</h2>
				<p>
					You are neither legally nor contractually obliged to provide personal data (Art. 13(2)(e)
					GDPR). However, without signing in (with Google, or with an email address and a password
					or email code), and without a display name, you cannot use the app.
				</p>
			</section>

			{/* 11. Updates */}
			<section>
				<h2 className="text-lg font-semibold text-(--text) mb-2">11. Updates to this policy</h2>
				<p>
					If our data processing changes, we may update this privacy policy. We will tell you about
					material changes by email or in the app.
				</p>
			</section>
		</LegalPage>
	);
}
