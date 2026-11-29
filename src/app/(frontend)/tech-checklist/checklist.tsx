"use client";

import { useState, useEffect } from "react";
import { Alert, Button, Select } from "@mantine/core";
import { type ScheduleItem, scheduleSchema } from "./schedule-type";
import { ChecklistPage } from "./checklist-page";
import styles from "./checklist.module.css";

interface ChecklistProps {
	events: {
		id: number;
		shortName: string;
		startDate: string;
		logo?: string | null;
	}[];
}

export function Checklist(props: ChecklistProps) {
	const [selectedEvent, setSelectedEvent] = useState(String(props.events[0]?.id ?? ""));
	const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
	const [fetchError, setFetchError] = useState<string>();

	useEffect(() => {
		setSelectedEvent(String(props.events[0]?.id ?? ""));
	}, [props.events]);

	useEffect(() => {
		if (!selectedEvent) {
			setSchedule([]);
			setFetchError(undefined);
			return;
		}

		const controller = new AbortController();
		(async () => {
			try {
				const query = new URLSearchParams({
					"where[event][equals]": selectedEvent,
					depth: "1",
					pagination: "false",
					sort: "scheduledTime",
				});
				for (const field of [
					"id",
					"type",
					"category",
					"platform",
					"isRace",
					"isCoop",
					"estimate",
					"scheduledTime",
					"otherRunners",
					"techPlatform",
					"specialRequirements",
					"layout",
				]) {
					query.set(`select[${field}]`, "true");
				}
				query.set("select[game][name]", "true");
				for (const field of ["id", "username", "pronouns"] as const) {
					query.set(`select[runners][${field}]`, "true");
				}
				query.set("select[runners][socials][twitch]", "true");

				const response = await fetch(`/api/runs?${query}`, { signal: controller.signal });
				if (!response.ok) throw new Error(`Could not load schedule (HTTP ${response.status}).`);

				const result = await response.json();
				const parsed = scheduleSchema.safeParse(result.docs);
				if (!parsed.success) throw new Error("Schedule response did not include a valid docs array.");

				setSchedule(parsed.data);
				setFetchError(undefined);
			} catch (error) {
				if (error instanceof Error && error.name === "AbortError") return;
				setSchedule([]);
				setFetchError(error instanceof Error ? error.message : "Could not load schedule.");
			}
		})();

		return () => controller.abort();
	}, [selectedEvent]);

	return (
		<>
			<Select
				className={styles.noPrint}
				data={props.events.map((event) => ({
					value: String(event.id),
					label: event.shortName,
				}))}
				value={selectedEvent}
				onChange={(value) => setSelectedEvent(value ?? "")}
			/>
			{fetchError && <Alert color="red">{fetchError}</Alert>}
			<Button className={styles.noPrint} onClick={() => window.print()}>
				Print
			</Button>
			<div>
				{schedule.map((item) => (
					<ChecklistPage
						key={item.id}
						item={item}
						eventLogo={props.events.find((event) => String(event.id) === selectedEvent)?.logo}
					/>
				))}
			</div>
		</>
	);
}
