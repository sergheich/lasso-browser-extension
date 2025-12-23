import React from "react";
import { createRoot, type Root } from "react-dom/client";
import MonitorUI from "../components/MonitorUI";
import { EmailProvider } from "../context/EmailContext";
import bootstrapCSS from 'bootstrap/dist/css/bootstrap.min.css?inline';
import shadowDOMStyles from '../assets/shadowDOM.css?inline';
import { MESSAGE_ACTIONS, type EmailItem, type EmailLog, type EmailsFoundArgs, type GetEmailLogsArgs, type GetEmailsMessage, type ProcessedEmailLogArgs, type ResetEmailLogArgs, type SaveEmailLogArgs, type SaveEmailsMessage } from "../types";

const APP_ROOT_ID = 'email-monitor-react-root';
let root: Root | null = null;
let reactWrapper: HTMLElement | null = null;
let rootContainer: HTMLElement | null = null;
let shadowRoot: ShadowRoot | null = null;

class ScriptManager {
	static initialize(): void {
		window.addEventListener(MESSAGE_ACTIONS.EMAILS_FOUND, ScriptManager.onEmailFound);
		window.addEventListener(MESSAGE_ACTIONS.SAVE_EMAIL_LOG, ScriptManager.onSaveEmailLog);
		window.addEventListener(MESSAGE_ACTIONS.RESET, ScriptManager.onReset);
		window.addEventListener(MESSAGE_ACTIONS.GET_EMAIL_LOG, ScriptManager.onGetEmailsLog);

		// Inject the hook script into the page
		const scriptElement = document.createElement('script');
		scriptElement.src = chrome.runtime.getURL('content_script/injectedScript.js');
		scriptElement.type = 'module';
		scriptElement.onload = () => scriptElement.remove();

		(document.head || document.documentElement).appendChild(scriptElement);
	}

	static onEmailFound(event: Event): void {
		const customEvent = event as CustomEvent<EmailsFoundArgs>;
		if (customEvent) {
			const emailFound: EmailLog = {
				emailItems: customEvent.detail.foundEmails.map(e => ({ email: e } as EmailItem)),
				timestamp: Date.now(),
			};

			ScriptManager.mountMonitorUI(emailFound);
		}
	}

	static onSaveEmailLog(event: Event): void {
		const saveEmailLogEvent = event as CustomEvent<SaveEmailLogArgs>;
		if (saveEmailLogEvent) {
			const processedEmailLog = saveEmailLogEvent.detail.emailLog;

			const saveEmailsMessage: SaveEmailsMessage = {
				action: MESSAGE_ACTIONS.SAVE_EMAIL_LOG,
				payload: processedEmailLog
			};
			try {
				chrome.runtime?.sendMessage(saveEmailsMessage);
				const emailsToMask = processedEmailLog.emailItems.filter(e => e.dismiss !== true).map(e => e.email);
				window.dispatchEvent(new CustomEvent<ProcessedEmailLogArgs>(MESSAGE_ACTIONS.EMAILS_PROCESSED, { detail: { emailsToMask } }));
			}
			catch (err) {
				console.error("Can not save emails: ", err)
			}
		}
	}

	static onReset(event: Event): void {
		const resetEmailEvent = event as CustomEvent<ResetEmailLogArgs>;
		if (resetEmailEvent) {
			const emailsToMask = resetEmailEvent.detail.emailLog.emailItems.map(item => item.email)
			window.dispatchEvent(new CustomEvent<ProcessedEmailLogArgs>(MESSAGE_ACTIONS.EMAILS_PROCESSED, { detail: { emailsToMask } }));
		}
	}

	// Function to mount React component
	private static mountMonitorUI(emailLog: EmailLog) {
		rootContainer = document.getElementById(APP_ROOT_ID);
		if (!rootContainer) {
			rootContainer = document.createElement('div');
			rootContainer.id = APP_ROOT_ID;
			document.body.appendChild(rootContainer);

			// Create Shadow DOM to isolate styles from page
			shadowRoot = rootContainer.attachShadow({ mode: 'open' });

			// Inject Bootstrap CSS into Shadow DOM
			const bootstrapStyle = document.createElement('style');
			bootstrapStyle.textContent = bootstrapCSS;
			shadowRoot.appendChild(bootstrapStyle);

			// // Inject Shadow DOM base styles
			const shadowStyle = document.createElement('style');
			shadowStyle.textContent = shadowDOMStyles;
			shadowRoot.appendChild(shadowStyle);

			// Create a wrapper div for React content in shadow DOM
			reactWrapper = document.createElement('div');
			reactWrapper.id = 'react-wrapper';
			// Add data-bs-theme attribute for proper theming
			reactWrapper.setAttribute('data-bs-theme', 'light');
			shadowRoot.appendChild(reactWrapper);

			// Create React root in the shadow DOM
			root = createRoot(reactWrapper);
		}

		// Force popup to show on every email detection
		const showPopup = true;
		const renderedElement: React.ReactNode = (
			React.createElement(React.StrictMode, null,
				React.createElement(EmailProvider, null,
					React.createElement(MonitorUI, {
						foundIssue: emailLog,
						key: Date.now(), isVisible: showPopup, parentContainer: reactWrapper!, onClose: () => {
							if (root && rootContainer) {
								root.unmount();
								rootContainer.remove();

								root = null;
								shadowRoot = null;
								rootContainer = null;
								reactWrapper = null;
							}
						}
					})
				)
			)
		) as React.ReactNode;

		root!.render(renderedElement);
	}

	private static async onGetEmailsLog(_: Event): Promise<void> {
		try {
			const storageData = await chrome.runtime?.sendMessage({ action: MESSAGE_ACTIONS.GET_EMAIL_LOG } as GetEmailsMessage);
			window.dispatchEvent(new CustomEvent<GetEmailLogsArgs>(MESSAGE_ACTIONS.EMAILS_LOG_LOADED, { detail: { storage: storageData } }));
		} catch (err) {
			console.error("Can not get email logs: ", err);
			window.dispatchEvent(new CustomEvent<GetEmailLogsArgs>(MESSAGE_ACTIONS.EMAILS_LOG_LOADED, { detail: { storage: undefined } }));
		}
	}
}

ScriptManager.initialize();
