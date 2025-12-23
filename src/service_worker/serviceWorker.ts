
import { MESSAGE_ACTIONS, type StorageMessage } from '../types';
import { EmailLogsStorage } from '../utils/storage';

function initializeServiceWorker() {
  chrome.runtime.onMessage.addListener(
    (message: StorageMessage, _sender, sendResponse) => {
      let handled = false;
      console.log("SW: ", message);
      if (message.action === MESSAGE_ACTIONS.SAVE_EMAIL_LOG) {
        EmailLogsStorage.AddEmailLog(message.payload)
          .catch((error) => {
            console.error('Failed to save email log:', error);
          });

        handled = true;
      }
      else if (message.action === MESSAGE_ACTIONS.GET_EMAIL_LOG) {
        EmailLogsStorage.GetEmailHistory().then(response => {
          sendResponse(response);
        }).catch(error => {
          console.error('Failed to get temporary data: ', error);
        });

        handled = true;
      }

      return handled;
    }
  );
}

initializeServiceWorker();
