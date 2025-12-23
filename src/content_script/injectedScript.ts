
import { EMAIL_PLACEHOLDER, EMAIL_REGEX, MESSAGE_ACTIONS, OneDay, type EmailsFoundArgs, type GetEmailLogsArgs, type ProcessedEmailLogArgs } from "../types";

class HttpInterceptor {
	static initialize(): void {
		console.log("Initialized interceptor");
		const { fetch: originalFetch } = window;
		window.fetch = async (...args) => {
			const [requestInfo, requestInit] = args;
			const url = requestInfo instanceof Request ? requestInfo.url : requestInfo.toString();

			if (url.includes('/f/conversation') && requestInit && requestInit.method === 'POST' && !!requestInit.body) {
				try {
					HttpInterceptor.updateUI();
					const foundEmails = await HttpInterceptor.checkPayloadForEmails(requestInit.body as string);
					if (foundEmails && foundEmails.length > 0) {
						const emailsToMask = await HttpInterceptor.processPayload({ foundEmails });
						if (emailsToMask?.length > 0) {
							const originalBody = requestInit.body as string;
							const modifiedBody = originalBody.replace(EMAIL_REGEX, (match: string) => {
								if (emailsToMask.includes(match)) {
									return EMAIL_PLACEHOLDER;
								}
								return match;
							});

							requestInit.body = modifiedBody;
						}
					}
				} finally {
					HttpInterceptor.updateUI(false);
				}
			}

			return originalFetch(requestInfo, requestInit);
		}
	}

	private static async checkPayloadForEmails(originalBody: string): Promise<string[] | null> {
		const bodyObj = JSON.parse(originalBody);
		if (bodyObj) {
			let foundEmails = bodyObj.messages[0].content.parts.join(" ").match(EMAIL_REGEX) as string[];
			const emailsToDismiss = await HttpInterceptor.fetchDismissedEmails();
			if (!!foundEmails && emailsToDismiss.length > 0) {
				foundEmails = foundEmails.filter(email => !emailsToDismiss.includes(email));
			}

			return foundEmails;
		}
		return null;
	}

	private static processPayload(payload: EmailsFoundArgs): Promise<string[]> {
		return new Promise((resolve) => {
			const event = new CustomEvent<EmailsFoundArgs>(MESSAGE_ACTIONS.EMAILS_FOUND, { detail: payload });
			window.dispatchEvent(event);

			window.addEventListener(MESSAGE_ACTIONS.EMAILS_PROCESSED, (event: Event) => {
				const processedEmailLog = event as CustomEvent<ProcessedEmailLogArgs>;
				if (processedEmailLog) {
					resolve(processedEmailLog.detail.emailsToMask);
				}

			}, { once: true });
		});
	}

	private static updateUI(hide: boolean = true): void {
		setTimeout(() => {
			const messageContainers = document.querySelectorAll('article[data-turn=user]');
			if (messageContainers.length > 0) {
				const lastContainer = messageContainers[messageContainers.length - 1] as HTMLElement;
				lastContainer.style.visibility = hide ? "hidden" : "visible";
			}
		}, hide ? 50 : 1000);
	}

	private static fetchDismissedEmails(): Promise<string[]> {
		return new Promise<string[]>(resolve => {
			window.addEventListener(MESSAGE_ACTIONS.EMAILS_LOG_LOADED, (event: Event) => {
				const customEvent = event as CustomEvent<GetEmailLogsArgs>;
				if (customEvent) {
					const emailsToDismiss = new Set<string>();
					const now = new Date();
					customEvent.detail.storage?.emailLogs?.forEach(log => {
						const startDate = new Date(log.timestamp);
						const diffInDays = Math.round((now.getTime() - startDate.getTime()) / OneDay);
						log.emailItems.forEach(emailItem => {
							if (emailItem.dismiss === true && diffInDays < 1) {
								emailsToDismiss.add(emailItem.email);
							}
						});
					})
					resolve(Array.from(emailsToDismiss));
				} else {
					resolve([]);
				}
			}, { once: true });

			window.dispatchEvent(new CustomEvent(MESSAGE_ACTIONS.GET_EMAIL_LOG));
		});
	}
}

HttpInterceptor.initialize();
