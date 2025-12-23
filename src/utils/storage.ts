import { type EmailLog, type StorageData, STORAGE_KEY } from '../types';

export class EmailLogsStorage {
  public static async GetEmailHistory(): Promise<StorageData | undefined> {
    try {
      const data = await chrome?.storage?.local?.get(STORAGE_KEY);
      if (data === undefined) {
        return undefined;
      }

      const storedData = data[STORAGE_KEY] as StorageData | undefined;

      if (storedData && storedData.emailLogs?.length > 0) {
        storedData.emailLogs.sort((a, b) => b.timestamp - a.timestamp);
      }

      return storedData || undefined;
    } catch (error) {
      console.error('Error retrieving email history:', error);
      return undefined;
    }
  }

  public static async AddEmailLog(newLog: EmailLog): Promise<void> {
    const history = await EmailLogsStorage.GetEmailHistory();
    let newHistory;
    if (history) {
      newHistory = [newLog, ...history.emailLogs].slice(0, 10);
    } else {
      newHistory = [newLog];
    }

    const dataToStore: StorageData = { emailLogs: newHistory };
    try {

      console.log("Data to store: ", dataToStore);
      await chrome.storage.local.set({ [STORAGE_KEY]: dataToStore });
    } catch (error) {
      console.error('Error saving email log:', error);
    }
  }
}

