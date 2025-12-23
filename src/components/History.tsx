import { Alert, Badge } from "react-bootstrap";
import { useEmailContext } from "../context/EmailContext";
import { useEffect, useState } from "react";
import type { StorageData } from "../types";

const History: React.FC = () => {

    const { loadHistory } = useEmailContext();
    const [storageData, setStorageData] = useState<StorageData>({ emailLogs: [] });

    useEffect(() => {
        (async () => {
            const history = await loadHistory(); 
            if (history) {
                setStorageData(history);
            }
        })();
    }, []);

    return (
        <>
            {storageData?.emailLogs?.length > 0 ? (
                <ul className="list-group">
                    {storageData.emailLogs.map((log) => (
                        <li className="list-group-item" key={log.timestamp}>
                            <div>
                                {new Date(log.timestamp).toLocaleString()}
                            </div>
                            <strong>Emails: </strong>
                            <ul>
                                {log.emailItems.map(item => (<li> {item.email} {item.dismiss === true ? (<Badge bg="warning" text="dark">Dismiss</Badge>) : (<span></span>)} </li>))}
                            </ul>
                        </li>
                    ))}
                </ul>
            ) : (
                <Alert>
                    <div className="p-3">
                        <span className="fs-5">ℹ️</span>
                        <span>No history available</span>
                    </div>
                </Alert>)
            }
        </>
    )
}

export default History;