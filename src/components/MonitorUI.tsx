// // src/components/MonitorUI.tsx
import React, { useState, type ChangeEvent } from 'react';
import { useEmailContext } from '../context/EmailContext';
import { Modal, Tab, Nav, Button, Alert, Form, Table } from 'react-bootstrap';
import History from './History';
import type { EmailItem, EmailLog } from '../types';


interface MonitorUIProps {
	foundIssue: EmailLog,
	isVisible?: boolean;
	onClose?: () => void;
	parentContainer: HTMLElement;
}

const MonitorUI: React.FC<MonitorUIProps> = ({ foundIssue, isVisible = true, onClose, parentContainer }) => {
	const { reset, updateStorageAndResend } = useEmailContext();
	const [activeTab, setActiveTab] = useState<'found' | 'history'>('found');
	const [showPopup, setShowPopup] = useState(isVisible);

	const [emailLog, setEmailLog] = useState<EmailLog>(foundIssue)

	const handleEmailDismiss = (emailItem: EmailItem, e: ChangeEvent<HTMLInputElement>): void => {
		emailLog.emailItems.find(e => e.email === emailItem.email)!.dismiss = e.target.checked;
		setEmailLog(emailLog);
	}

	const handleDismiss = () => {
		updateStorageAndResend(emailLog);

		// Close popup immediately
		setShowPopup(false);
		onClose?.();
	};

	const close = () => {
		reset(emailLog);
		// Close popup immediately
		setShowPopup(false);
		onClose?.();
	}

	return (
		<Modal show={showPopup} backdrop="static" onHide={close} centered container={parentContainer}>
			<Modal.Header closeButton >
				<Modal.Title> Prompt Monitoring</Modal.Title>
			</Modal.Header>

			<Modal.Body className="p-3">
				<Tab.Container activeKey={activeTab} onSelect={(key) => setActiveTab(key as 'found' | 'history')}>
					<Nav variant="tabs" className="border-bottom">
						<Nav.Item>
							<Nav.Link eventKey="found" className="fw-semibold">
								<span role="img" aria-label="detected">🔍</span> Issues Found
							</Nav.Link>
						</Nav.Item>
						<Nav.Item>
							<Nav.Link eventKey="history" className="fw-semibold">
								<span role="img" aria-label="history">📋</span> History
							</Nav.Link>
						</Nav.Item>
					</Nav>

					<Tab.Content className="p-3">
						<Tab.Pane eventKey="found">
							{emailLog?.emailItems?.length > 0 ? (
								<>
									<Form>
										<Table striped bordered>
											<thead>
												<tr>
													<th>Email</th>
													<th>Dismiss</th>
												</tr>
											</thead>
											<tbody>
												{emailLog.emailItems.map((emailItem) =>
												(
													<tr>
														<td>
															{emailItem.email}
														</td>
														<td>
															<Form.Check id={emailItem.email} checked={emailItem.dismiss} onChange={(e) => handleEmailDismiss(emailItem, e)}>
															</Form.Check>
														</td>
													</tr>
												))}
											</tbody>
										</Table>
									</Form>
								</>

							) : (
								<Alert variant="info" className="d-flex align-items-center gap-2">
									<div>No emails detected in current request</div>
								</Alert>
							)}
						</Tab.Pane>

						<Tab.Pane eventKey="history">
							<History />
						</Tab.Pane>
					</Tab.Content>
				</Tab.Container>
			</Modal.Body>

			<Modal.Footer className="border-top">
				<Button variant="primary" onClick={handleDismiss}>
					Send
				</Button>
			</Modal.Footer>
		</Modal>
	);
};

export default MonitorUI;