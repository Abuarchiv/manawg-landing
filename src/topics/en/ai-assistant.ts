// English page on using ManaWG from AI assistants. German counterpart: ../de/ai-assistant.ts.
// Facts come from the README of the MCP server (github.com/Abuarchiv/manawg-mcp) and the app README; links are prefix-free.
import type { Topic } from '../types.ts';

export const AI_ASSISTANT_EN: Record<string, Topic> = {
	'ai-assistant': {
		link: 'ManaWG with an AI assistant',
		updated: '2026-12-28',
		published: '2026-12-11',
		title: 'Flat-share app with AI: Claude, ChatGPT, Cursor | ManaWG',
		description:
			'Connect ManaWG to Claude, ChatGPT or Cursor: ask what is due, book an expense, add shopping items. Through MCP and OAuth, no key to copy, disconnect any time.',
		h1: 'Use ManaWG with an AI assistant',
		intro:
			'The ManaWG MCP server connects an AI assistant such as Claude, ChatGPT or Cursor to your flat. The assistant then works the way you do in the app: it reads what is due, books what you just paid, puts milk on the shopping list and tells you what you owe and who still owes you. It is optional and stays off until you connect something. The hosted server is at https://mcp.manawg.com/mcp, you sign in with your ManaWG account, and there is no key to copy and nothing to install.',
		sources: [
			['ManaWG MCP (GitHub)', 'https://github.com/Abuarchiv/manawg-mcp'],
			[
				'All tools, resources and prompts (GitHub)',
				'https://github.com/Abuarchiv/manawg-mcp/blob/main/docs/tools.md',
			],
			['ManaWG app repository (GitHub)', 'https://github.com/Abuarchiv/manawg'],
			[
				'MCP specification: authorization',
				'https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization',
			],
		],
		sections: [
			[
				'What the assistant can do',
				'The assistant acts as your account, in all your flats and with the same rights you have in the app. It can read everything you can see, and create and edit expenses, fixed costs, shopping items, supplies, chores, noticeboard posts, chat messages, events and absences. It also settles debts the way the app does.\nTypical requests: “What is due in the flat this week?”, “I paid €42.80 for groceries, split it between everyone except Jonas.”, “What do I owe, and who still owes me?”, “Put oat milk and dish soap on the shopping list.”, “I’m away from the 12th to the 19th, take me off the cleaning rota.”, “Write a friendly reminder for the open balances, but don’t send it.”',
			],
			[
				'What it cannot do',
				'The assistant cannot delete a flat, change your account or sign-in, or move money. ManaWG never moves money, and settling up only records what you paid each other.\nBefore 21 actions the server asks you to confirm in your assistant: deleting or undoing entries, revoking access, moving someone out, emailing an invite, sending a payment or chore reminder, and announcing a shopping trip. Ordinary entries such as chat messages, expenses or shopping items notify the others as they do in the app, without asking. If your client cannot ask, these actions are left to the app. A client set to approve every call on its own also approves these. Read tools are marked read-only, so clients can ask before every other call.',
			],
			[
				'How to connect an assistant',
				'1. If you do not have one yet, create an account and a flat at app.manawg.com. Once signed in, the assistant can also create a flat itself.\n2. Add the address https://mcp.manawg.com/mcp in your client, as the table shows.\n3. The client opens your browser. Sign in to ManaWG and allow the assistant on the consent page.\n4. Ask the assistant about your flat, for example what is due this week.',
			],
			[
				'Sign-in and consent',
				'The server uses OAuth 2.1, as the MCP authorization specification describes it. The client registers and starts the sign-in, the app shows a consent page, and only when you allow does the client receive an access token. Sign-in runs through Supabase Auth, which also handles the app’s own sign-in.\nThe MCP server stores nothing. It checks each token and forwards the request to the app, which applies the same membership checks as for your phone. Money is in integers of the currency’s smallest unit, cents for the euro, a write is retried only where the app recognises the repeat, so nothing is booked twice, and errors come back as a code from a fixed list.',
			],
			[
				'Staying in control',
				'Every assistant you connected is listed in the app under Settings, Access, and you disconnect it there. A disconnected assistant has no access any more. The privacy policy describes what is processed and who the recipients are. Keep in mind that the provider of the assistant sees what it reads from your flat.',
			],
			[
				'Self-hosting and source code',
				'The MCP server is open source under Apache-2.0, in the Abuarchiv/manawg-mcp repository on GitHub. If you run ManaWG yourself, you can run it locally over stdio, behind an API key over HTTP, or as your own OAuth server in front of your instance, also with Docker (ghcr.io/abuarchiv/manawg-mcp). The app itself is covered on [Open-source flat-share app](/open-source-flat-share-app). There are 90 tools, 3 resources and 4 prompts (daily brief, shopping run, payment reminder and settlement plan); the full list is in the sources.',
			],
		],
		tables: [
			{
				after: 'How to connect an assistant',
				title: 'Connecting an assistant to ManaWG',
				header: ['Client', 'How to add it'],
				rows: [
					['Claude Code', 'claude mcp add --transport http manawg https://mcp.manawg.com/mcp'],
					[
						'Claude (web, desktop)',
						'claude.ai/customize/connectors, Add, Add custom connector, URL https://mcp.manawg.com/mcp, sign-in method OAuth',
					],
					[
						'ChatGPT',
						'chatgpt.com/plugins, plus button, Add custom MCP server, then the URL and OAuth (per OpenAI for Business, Enterprise and Edu, on the web only)',
					],
					[
						'Cursor, VS Code, others',
						'Add a streamable HTTP server with the URL https://mcp.manawg.com/mcp',
					],
				],
				note: 'Details follow the README of the ManaWG MCP server. Client menus change.',
			},
		],
		faq: [
			[
				'Can I use ManaWG with Claude or ChatGPT?',
				'Yes, through the ManaWG MCP server at https://mcp.manawg.com/mcp. You enter the address in Claude, ChatGPT, Cursor or another MCP client, sign in to ManaWG and allow the assistant. There is no key to copy.',
			],
			[
				'Does the connection cost anything?',
				'ManaWG charges nothing for it. What your assistant or its subscription costs is up to the provider of the assistant.',
			],
			[
				'Can the assistant delete something or transfer money?',
				'It can delete single entries, but only after you confirm. It cannot transfer money, because ManaWG never moves money. The assistant cannot delete a flat or change your account.',
			],
			[
				'How do I disconnect an assistant?',
				'In the app under Settings, Access. Every connected assistant is listed there, and you disconnect it with one tap.',
			],
			[
				'Does it work with a self-hosted ManaWG instance?',
				'Yes. The MCP server can be self-hosted, locally over stdio, behind an API key over HTTP or as your own OAuth server in front of your instance. The guide is in the Abuarchiv/manawg-mcp repository.',
			],
		],
	},
};
