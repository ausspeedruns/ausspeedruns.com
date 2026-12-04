import { tz } from "@date-fns/tz";
import { format } from "date-fns";
import type { TechItem } from "#utilities/schedule/techSchedule.ts";
import { isPerformanceType, runTypeLabel } from "#utilities/schedule/constants.ts";
import styles from "./checklists-page.module.css";

const RUN_CHECKLIST = {
	preRun: ["ALL unused gear removed from table", "Wipe down headsets"],
	setup: [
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
	postStart: [
		"Speakers Audio",
		"Monitor Twitch Chat",
		"Check if Social Media is rostered, if not, try to take some photos",
	],
} as const;

const SEGMENT_CHECKLIST = {
	preRun: ["ALL unused gear removed from table", "Wipe down headsets"],
	setup: [
		"Mics on and levels checked",
		"Presenter names/pronouns",
		"Correct layout/scene",
		"Cameras",
		"Preview audio",
		"Presenters informed about going live",
	],
	postStart: ["Speakers Audio", "Monitor Twitch Chat"],
} as const;

type ConsoleType = "Analogue Console" | "HD Console" | "PC" | "Unknown";

const CONSOLE_CHECKLISTS: Record<ConsoleType, readonly string[]> = {
	"Analogue Console": ["HDMI from OREI Tx into RetroTink", "Monitor on correct source"],
	"HD Console": ["HDMI from OREI Tx into Console", "Monitor on correct source"],
	PC: ["HDMI from OREI Tx into PC", "Monitor on correct source", "Steam/Launcher Overlay Off", "Wipe Down Keyboard + Mouse"],
	Unknown: ["Discuss with runner how to capture console"],
};

const CONSOLE_TYPES: Record<string, ConsoleType> = {
	PC: "PC",
	"PlayStation 1": "Analogue Console",
	"PlayStation 2": "Analogue Console",
	"PlayStation 3": "HD Console",
	"PlayStation 4": "HD Console",
	"PlayStation 5": "HD Console",
	Xbox: "Analogue Console",
	"Xbox 360": "HD Console",
	"Xbox One": "HD Console",
	"Xbox Series S": "HD Console",
	"Xbox Series X": "HD Console",
	NES: "Analogue Console",
	SNES: "Analogue Console",
	"Nintendo 64": "Analogue Console",
	N64: "Analogue Console",
	GameCube: "Analogue Console",
	Wii: "Analogue Console",
	"Wii U": "HD Console",
	WiiU: "HD Console",
	"NES Classic": "HD Console",
	"Nintendo Switch": "HD Console",
	Switch: "HD Console",
	"Nintendo Switch 2": "HD Console",
	"Switch 2": "HD Console",
	"Game Boy": "Analogue Console",
	"Game Boy Color": "Analogue Console",
	"Game Boy Advance": "Analogue Console",
	"Game Boy Player": "Analogue Console",
	Saturn: "Analogue Console",
	"Mega Drive": "Analogue Console",
	Genesis: "Analogue Console",
	Arcade: "Unknown",
};

const normalisePlatform = (platform: string) => platform.trim().toLowerCase().replace(/\s+/g, " ");

const CONSOLE_TYPES_BY_NAME = new Map(
	Object.entries(CONSOLE_TYPES).map(([platform, type]) => [normalisePlatform(platform), type]),
);

function getConsoleChecklist(platform: string | null) {
	const consoleType = (platform && CONSOLE_TYPES_BY_NAME.get(normalisePlatform(platform))) || "Unknown";
	return CONSOLE_CHECKLISTS[consoleType];
}

function ChecklistSection({ title, items }: { title: string; items: readonly string[] }) {
	return (
		<section className={styles.checkSection}>
			<h2 className={styles.sectionHeading}>{title}</h2>
			<ul className={styles.checkList}>
				{items.map((check) => (
					<li key={check}>
						<span className={styles.box} aria-hidden />
						{check}
					</li>
				))}
			</ul>
		</section>
	);
}

function WriteIn({ label, prefill }: { label: string; prefill?: string }) {
	return (
		<div className={styles.writeIn}>
			<span className={styles.label}>{label}</span>
			<span className={styles.writeInLine}>{prefill}</span>
		</div>
	);
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<div className={styles.fact}>
			<dt className={styles.label}>{label}</dt>
			<dd>{children}</dd>
		</div>
	);
}

interface ChecklistProps {
	item: TechItem;
	/** Name of the medley this game is part of */
	medley?: string;
	number: number;
	total: number;
	timezone: string;
	eventName: string | null;
	eventLogo?: string | null;
	generatedAt: string | null;
}

export function ChecklistPage({ item, medley, number, total, timezone, eventName, eventLogo, generatedAt }: ChecklistProps) {
	const isRun = isPerformanceType(item.type);
	const checklist = isRun ? RUN_CHECKLIST : SEGMENT_CHECKLIST;
	const zone = { in: tz(timezone) };
	const title = item.game?.name ?? item.title;
	const platform = item.techPlatform || item.platform;
	const kicker = medley ? `Medley · ${medley}` : isRun ? null : (item.segmentType?.name ?? runTypeLabel(item.type));
	const people = [
		...item.runners.map((runner) => ({ key: runner.id, name: runner.username, pronouns: runner.pronouns })),
		...item.otherRunners.map((name) => ({ key: `other-${name}`, name, pronouns: null })),
	];
	const runFormat = item.isRace ? "Race" : item.isCoop ? "Co-op" : people.length > 1 ? "Multiplayer" : "Solo";

	return (
		<li className={styles.sheet}>
			<header className={styles.header}>
				<div className={styles.runNumber}>
					<span className={styles.number}>{number}</span>
					<span className={styles.of}>of {total}</span>
				</div>
				<div className={styles.titleBlock}>
					{kicker && <div className={styles.kicker}>{kicker}</div>}
					<h1 className={title.length > 40 ? `${styles.title} ${styles.titleLong}` : styles.title}>{title}</h1>
					{item.category && <div className={styles.category}>{item.category}</div>}
				</div>
				<div className={styles.when}>
					{item.scheduledTime ? (
						<>
							<span className={styles.day}>{format(new Date(item.scheduledTime), "EEE d MMM", zone)}</span>
							<span className={styles.time}>{format(new Date(item.scheduledTime), "h:mm a", zone)}</span>
						</>
					) : (
						<span className={styles.time}>TBD</span>
					)}
				</div>
			</header>

			<dl className={styles.facts}>
				{isRun && (
					<Fact label="Platform">
						{platform || "Unknown"}
						{item.techPlatform && item.platform && item.techPlatform !== item.platform && (
							<span className={styles.secondary}> (listed as {item.platform})</span>
						)}
					</Fact>
				)}
				<Fact label="Estimate">{item.estimate}</Fact>
				<Fact label="Layout">{item.layout || "Not set"}</Fact>
				{isRun && <Fact label="Format">{runFormat}</Fact>}
			</dl>

			<section className={styles.people}>
				<h2 className={styles.label}>{isRun ? "Runners" : "Presenters"}</h2>
				{people.length > 0 ? (
					<ol className={styles.peopleList}>
						{people.map((person) => (
							<li key={person.key}>
								<span className={styles.box} aria-hidden />
								<span className={styles.personName}>{person.name}</span>
								{person.pronouns && <span className={styles.pronouns}>{person.pronouns}</span>}
							</li>
						))}
					</ol>
				) : (
					<WriteIn label="None listed, write in" />
				)}
			</section>

			{item.specialRequirements?.trim() && (
				<section
					className={
						item.specialRequirements.length > 350
							? `${styles.requirements} ${styles.requirementsLong}`
							: styles.requirements
					}
				>
					<h2 className={styles.label}>Special requirements</h2>
					<p>{item.specialRequirements.trim()}</p>
				</section>
			)}

			<section className={styles.staff}>
				<WriteIn label="Tech" />
				<WriteIn label="Host" />
				<WriteIn label="Front desk" />
				<WriteIn label="Social media" />
				<WriteIn label="Actual start" />
				<WriteIn label="Actual end" />
			</section>

			<div className={styles.checklists}>
				<ChecklistSection title="Pre-run" items={checklist.preRun} />
				<ChecklistSection
					title="Setup"
					items={isRun ? [...getConsoleChecklist(platform), ...checklist.setup] : checklist.setup}
				/>
				<ChecklistSection title="Post start" items={checklist.postStart} />
			</div>

			<div className={styles.notes}>
				<section className={styles.notesBox}>
					<h2 className={styles.label}>Notes</h2>
				</section>
				<section className={styles.notesBox}>
					<h2 className={styles.label}>Issues (for post-event review)</h2>
				</section>
			</div>

			<footer className={styles.footer}>
				{eventLogo ? <img className={styles.logo} src={eventLogo} alt="" /> : <span>{eventName}</span>}
				<span>
					{generatedAt && `Printed ${format(new Date(generatedAt), "EEE d MMM h:mm a", zone)} · `}
					Sheet {number} of {total}
				</span>
			</footer>
		</li>
	);
}
