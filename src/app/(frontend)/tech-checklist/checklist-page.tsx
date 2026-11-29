import type { ScheduleItem } from "./schedule-type";
import styles from "./checklists-page.module.css";
import { format } from "date-fns";

const CHECKLIST_ITEMS = {
	preTech: ["ALL unused gear removed from table", "Wipe down headsets"],
	postConsole: [
		"Runner's equipment setup",
		"Runner Info/Pronouns",
		"Game Video",
		"Audio",
		"Cropping",
		"Cameras",
		"Names match order",
		"Preview audio",
		"Runner informed about going live",
	],
	postTech: [
		"Speakers Audio",
		"Monitor Twitch Chat",
		"Check if Social Media is rostered, if not, try to take some photos",
	],
} as const;

const PC_CHECKLIST = [
	"HDMI from OREI Tx into PC",
	"Monitor on correct source",
	"Steam/Launcher Overlay Off",
	"Wipe Down Keyboard + Mouse",
] as const;

const HD_CONSOLE_CHECKLIST = ["HDMI from OREI Tx into Console", "Monitor on correct source"] as const;

const UNKNOWN_CHECKLIST = ["Discuss with runner how to capture console."] as const;

const CONSOLE_CHECKLIST = ["HDMI from OREI Tx into RetroTink", "Monitor on correct source"] as const;

const CONSOLE_TYPES = {
	PC: "PC",
	"PlayStation 1": "Analogue Console",
	"PlayStation 2": "Analogue Console",
	"PlayStation 3": "HD Console",
	"PlayStation 4": "HD Console",
	"PlayStation 5": "HD Console",
	"Xbox 360": "HD Console",
	SNES: "Analogue Console",
	NES: "Analogue Console",
	"NES Classic": "HD Console",
	"Nintendo Switch": "HD Console",
	"Xbox Series S": "HD Console",
	"Xbox Series X": "HD Console",
	GameCube: "Analogue Console",
	"Game Boy Advance": "Analogue Console",
	"Game Boy": "Analogue Console",
	"Game Boy Color": "Analogue Console",
	"Game Boy Player": "Analogue Console",
	Arcade: "Unknown",
	Saturn: "Analogue Console",
	WiiU: "HD Console",
} as const satisfies Record<string, ConsoleType>;

type ConsoleType = "Analogue Console" | "HD Console" | "PC" | "Unknown";

function getChecklist(consoleType: ConsoleType) {
	switch (consoleType) {
		case "Analogue Console":
			return CONSOLE_CHECKLIST;
		case "HD Console":
			return HD_CONSOLE_CHECKLIST;
		case "PC":
			return PC_CHECKLIST;
		case "Unknown":
			return UNKNOWN_CHECKLIST;
	}
}

function isKeyOf<T extends object>(obj: T, key: PropertyKey): key is keyof T {
	return key in obj;
}

interface ChecklistProps {
	item: ScheduleItem;
	printOnly?: boolean;
	index?: number;
	eventLogo?: string | null;
}

export function ChecklistPage(props: ChecklistProps) {
	const item = props.item;
	return (
		<li className={props.printOnly ? styles.printOnlyRunContainer : styles.runContainer}>
			<h1 className={styles.runTitle}>
				{props.eventLogo && <img className={styles.printOnly} src={props.eventLogo} />}
				<span>{typeof item.game === "object" ? item.game?.name : item.game}</span>
			</h1>
			<ul className={styles.runInfo}>
				<li>
					<span>Category</span>
					<span>{(item.category?.length ?? 0) > 40 ? "Way Too Long" : item.category}</span>
				</li>
				<li>
					<span>Platform</span>
					<span>{item.techPlatform ? item.techPlatform : item.platform}</span>
				</li>
				<li>
					<span>Estimate</span>
					<span>{item.estimate}</span>
				</li>
				<li>
					<span>Scheduled</span>
					<span>{item.scheduledTime ? format(new Date(item.scheduledTime), "E d H:mm a") : <br />}</span>
				</li>
				<li>
					<span>Layout</span>
					<span>{item.layout ?? "Unknown"}</span>
				</li>
			</ul>
			<div className={styles.people}>
				<ul className={styles.runRunners}>
					<h2>
						Runners{item.isRace && " [Race]"}
						{item.isCoop && " [Co-op]"}
					</h2>

					{item.runners
						?.filter((runner) => typeof runner === "object")
						.map((runner) => (
							<li key={runner.id}>
								<input type="checkbox" />
								{runner.username}{" "}
								<span className={styles.pronouns}>{runner.pronouns && `[${runner.pronouns}]`}</span>
							</li>
						))}
				</ul>
				<div className={styles.staff}>
					<h2>Tech</h2>
				</div>
			</div>
			<h2 className={styles.doNotPrint}>Checklist</h2>
			<div className={styles.runChecklistHeading}>Pre-run</div>
			<ul className={styles.runChecklist}>
				{CHECKLIST_ITEMS.preTech.map((check) => (
					<li key={check}>
						<input type="checkbox" />
						{check}
					</li>
				))}
			</ul>
			<div className={styles.runChecklistHeading}>Setup</div>
			<ul className={styles.runChecklist}>
				{item.platform &&
					getChecklist(isKeyOf(CONSOLE_TYPES, item.platform) ? CONSOLE_TYPES[item.platform] : "Unknown").map(
						(check) => (
							<li key={check}>
								<input type="checkbox" />
								{check}
							</li>
						),
					)}
				{CHECKLIST_ITEMS.postConsole.map((check) => (
					<li key={check}>
						<input type="checkbox" />
						{check}
					</li>
				))}
			</ul>
			<div className={styles.runChecklistHeading}>Post Start</div>
			<ul className={styles.runChecklist}>
				{CHECKLIST_ITEMS.postTech.map((check) => (
					<li key={check}>
						<input type="checkbox" />
						{check}
					</li>
				))}
			</ul>
			<div className={styles.runNotes}>
				<h3>Notes:</h3>
				<span>
					{item.specialRequirements
						?.split("\n")
						.flatMap((val, idx, arr) => (idx === arr.length - 1 ? val : [val, <br key={idx} />]))}
				</span>
			</div>
		</li>
	);
}
