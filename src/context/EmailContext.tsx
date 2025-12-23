import React, {
	createContext,
	useContext,
	type ReactNode,
} from 'react';
import { type EmailLog, type ResetEmailLogArgs, type SaveEmailLogArgs, type StorageData, MESSAGE_ACTIONS } from '../types';

// --- Types for Context ---
interface EmailContextType {
	loadHistory: () => Promise<StorageData | undefined>;
	updateStorageAndResend: (emailLog: EmailLog) => void;
	reset: (emailLog: EmailLog) => void;
}

// --- Create Context ---
const EmailContext = createContext<EmailContextType | undefined>(undefined);

// --- Create Provider Component ---
interface EmailProviderProps {
	children: ReactNode;
}

export const EmailProvider: React.FC<EmailProviderProps> = ({ children }) => {

	const loadHistory = (): Promise<StorageData | undefined> => {
		return new Promise<StorageData | undefined>(resolve => {
			try {
				const storageData = chrome.runtime?.sendMessage({ action: MESSAGE_ACTIONS.GET_EMAIL_LOG });
				resolve(storageData);
			} catch (err) {
				console.error("Can not get email logs:", err);
				resolve(undefined);
			}
		});
	}

	const contextValue: EmailContextType = {
		loadHistory: loadHistory,
		updateStorageAndResend: (emailLog: EmailLog) => {
			const event = new CustomEvent<SaveEmailLogArgs>(MESSAGE_ACTIONS.SAVE_EMAIL_LOG, { detail: { emailLog } });
			window.dispatchEvent(event);
		},
		reset: (emailLog: EmailLog) => {
			const event = new CustomEvent<ResetEmailLogArgs>(MESSAGE_ACTIONS.RESET, { detail: { emailLog } });
			window.dispatchEvent(event);
		}
	};

	return (
		<EmailContext.Provider value={contextValue}>{children}</EmailContext.Provider>
	);
};

// --- Custom Hook for Consumption ---
export const useEmailContext = () => {
	const context = useContext(EmailContext);
	if (context === undefined) {
		throw new Error('useEmailContext must be used within an EmailProvider');
	}

	return context;
};