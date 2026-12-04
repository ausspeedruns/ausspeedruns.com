"use client";

import { useState, type ReactNode } from "react";
import { Anchor, Button, Modal, type ButtonVariant } from "@mantine/core";

import styles from "./Popup.module.css";

interface PopupTriggerProps {
	label: string;
	title?: string | null;
	/** "link" renders inline text, "button" renders a standalone button. */
	as: "link" | "button";
	variant?: ButtonVariant | null;
	children: ReactNode;
}

export function PopupTrigger({ label, title, as, variant, children }: PopupTriggerProps) {
	const [opened, setOpened] = useState(false);

	return (
		<>
			{as === "link" ? (
				<Anchor component="button" type="button" className={styles.link} onClick={() => setOpened(true)}>
					{label}
				</Anchor>
			) : (
				<Button variant={variant ?? "default"} className={styles.button} onClick={() => setOpened(true)}>
					{label}
				</Button>
			)}
			<Modal opened={opened} onClose={() => setOpened(false)} title={title || label} size="lg" centered>
				<div className={styles.content}>{children}</div>
			</Modal>
		</>
	);
}
