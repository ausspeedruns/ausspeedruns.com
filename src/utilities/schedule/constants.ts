export const RUN_TYPES = [
	{ label: "Run", value: "run" },
	{ label: "Medley", value: "medley" },
	{ label: "Segment", value: "segment" },
	{ label: "Setup Buffer", value: "setupBuffer" },
	{ label: "Speech", value: "speech" },
	{ label: "News", value: "news" },
	{ label: "Other", value: "other" },
] as const;

export type RunType = (typeof RUN_TYPES)[number]["value"];

/** Types that are counted as a "run" for stats, profiles, game pages and VODs. */
export const COUNTED_RUN_TYPES = ["run", "medley"] as const satisfies readonly RunType[];

/** Types that take default setup time after them and can have runners, incentives and submissions. */
export function isPerformanceType(type: RunType | null | undefined): boolean {
	return type === "run" || type === "medley";
}

export const DEFAULT_SETUP_MINUTES = 10;

export function runTypeLabel(type: RunType | null | undefined): string {
	return RUN_TYPES.find((option) => option.value === type)?.label ?? "Run";
}

export const RUN_LAYOUTS = [
	"Standard",
	"Standard 2p",
	"Widescreen",
	"Widescreen 2p",
	"Widescreen 3p",
	"Widescreen 4p",
	"DS",
	"DS 2p",
	"GBA",
	"GBA 2p",
	"GBC",
	"GBC 2p",
	"3DS",
	"3DS 2p",
	"Standard Vertical",
	"Standard Widescreen",
	"Standard Band",
	"Widescreen 2p Bingo",
	"Top Bar Only",
	"1x1",
	"None",
] as const;
