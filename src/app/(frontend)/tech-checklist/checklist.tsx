"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Alert, Button, Group, Select, Text } from "@mantine/core";
import type { TechItem } from "#utilities/schedule/techSchedule.ts";
import { ChecklistPage } from "./checklist-page";
import pageStyles from "./checklists-page.module.css";
import styles from "./checklist.module.css";

interface ChecklistProps {
	events: string[];
	selectedEvent: string | null;
	eventName: string | null;
	eventLogo: string | null;
	timezone: string;
	generatedAt: string | null;
	items: TechItem[];
}

/** One sheet per game (medleys are split into their games). Setup buffers don't get a sheet. */
function toSheets(items: TechItem[]): { item: TechItem; medley?: string }[] {
	return items
		.filter((item) => item.type !== "setupBuffer")
		.flatMap((item) =>
			item.type === "medley" && item.children.length > 0
				? item.children.map((child) => ({ item: child, medley: item.title }))
				: [{ item }],
		);
}

export function Checklist(props: ChecklistProps) {
	const router = useRouter();
	const pathname = usePathname();
	const [isLoading, startTransition] = useTransition();
	const sheets = toSheets(props.items);

	function selectEvent(shortName: string | null) {
		if (!shortName) return;
		startTransition(() => router.push(`${pathname}?event=${encodeURIComponent(shortName)}`));
	}

	return (
		<>
			<Group className={styles.noPrint} align="end">
				<Select
					label="Event"
					data={props.events}
					value={props.selectedEvent}
					onChange={selectEvent}
					allowDeselect={false}
					searchable
					disabled={isLoading}
				/>
				<Button onClick={() => window.print()} disabled={isLoading || sheets.length === 0}>
					Print {sheets.length > 0 && `${sheets.length} sheets`}
				</Button>
			</Group>
			{sheets.length > 0 && (
				<Text className={styles.noPrint} size="sm" c="dimmed">
					Print on A4 portrait at 100% scale (Chrome: turn on &ldquo;Background graphics&rdquo; if the
					shading is missing).
				</Text>
			)}
			{props.events.length === 0 && (
				<Alert className={styles.noPrint} color="gray">
					There are no events yet.
				</Alert>
			)}
			{props.selectedEvent && sheets.length === 0 && (
				<Alert className={styles.noPrint} color="gray">
					{props.selectedEvent} has nothing scheduled.
				</Alert>
			)}
			{sheets.length > 0 && (
				<ul className={pageStyles.checklistRoot}>
					{sheets.map(({ item, medley }, index) => (
						<ChecklistPage
							key={item.id}
							item={item}
							medley={medley}
							number={index + 1}
							total={sheets.length}
							timezone={props.timezone}
							eventName={props.eventName}
							eventLogo={props.eventLogo}
							generatedAt={props.generatedAt}
						/>
					))}
				</ul>
			)}
		</>
	);
}
