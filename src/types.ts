// --- Constants ---
export const STORAGE_KEY = 'emailMonitorHistory';
export const EMAIL_PLACEHOLDER = '[EMAIL_ADDRESS]';
export const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
export const OneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
// --- Data Structures ---

export type EmailItem = {
  email: string;
  dismiss: boolean;
}

// The structure for an individual email log
export type EmailLog = {
  emailItems: EmailItem[];
  timestamp: number; // Unix timestamp 
}

// The structure for the data stored in chrome.storage.local
export type StorageData = {
  emailLogs: EmailLog[];
}

// --- Messaging ---

// Action types for messages between Content Script and Service Worker
export const MESSAGE_ACTIONS = {
  SAVE_EMAIL_LOG: 'SAVE_EMAIL_LOG',
  GET_EMAIL_LOG: 'GET_EMAIL_LOG',
  EMAILS_LOG_LOADED: 'EMAILS_LOG_LOADED',
  EMAILS_FOUND: 'EMAILS_FOUND',
  EMAILS_PROCESSED: 'EMAIL_PROCESSED',
  RESET: 'RESET'
} as const;

export type MessageAction = typeof MESSAGE_ACTIONS[keyof typeof MESSAGE_ACTIONS];

// Structure of the message payload 
export interface ExtensionMessage<T extends MessageAction, P> {
  action: T;
  payload: P;
}

export type SaveEmailsMessage = ExtensionMessage<typeof MESSAGE_ACTIONS.SAVE_EMAIL_LOG, EmailLog>;
export type GetEmailsMessage = ExtensionMessage<typeof MESSAGE_ACTIONS.GET_EMAIL_LOG, void>;
export type StorageMessage = SaveEmailsMessage | GetEmailsMessage;

//===== Custom event args
export type EmailsFoundArgs = {
  foundEmails: string[]
}

export type SaveEmailLogArgs = {
  emailLog: EmailLog;
}

export type ProcessedEmailLogArgs = {
  emailsToMask: string[];
}

export type GetEmailLogsArgs = {
  storage: StorageData | undefined;
}

export type ResetEmailLogArgs = {
  emailLog: EmailLog;
}