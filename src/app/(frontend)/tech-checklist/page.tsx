import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createLocalReq, getPayload } from "payload";
import configPromise from "#payload-config";
import { canAccessTechSchedule } from "#access/helpers.ts";
import { loadTechSchedule } from "#utilities/schedule/techSchedule.ts";
import { Checklist } from "./checklist";
import styles from "./page.module.css";

export const metadata: Metadata = {
	title: "Tech Checklist",
	robots: { index: false, follow: false },
};

interface TechChecklistPageProps {
	searchParams: Promise<{ event?: string | string[] }>;
}

export default async function TechChecklistPage({ searchParams }: TechChecklistPageProps) {
	const payload = await getPayload({ config: configPromise });
	const { user } = await payload.auth({ headers: await headers() });

	if (!user) {
		redirect(`/login?redirect=${encodeURIComponent("/tech-checklist")}`);
	}

	const req = await createLocalReq({ user }, payload);
	if (!(await canAccessTechSchedule(req))) {
		return (
			<main className={styles.page}>
				<h1>Tech Checklist</h1>
				<p>You need tech schedule access to use this page.</p>
			</main>
		);
	}

	const eventsResult = await payload.find({
		collection: "events",
		pagination: false,
		depth: 1,
		draft: true,
		overrideAccess: true,
		sort: "-timeSettings.startTime",
		select: { shortName: true, media: { logo: true } },
		populate: { media: { url: true } },
		req,
	});

	const events = eventsResult.docs.map((event) => ({
		shortName: event.shortName,
		logo: typeof event.media?.logo === "object" ? (event.media.logo?.url ?? null) : null,
	}));

	const { event: eventParam } = await searchParams;
	const requested = Array.isArray(eventParam) ? eventParam[0] : eventParam;
	const selected = events.find((event) => event.shortName === requested) ?? events[0];
	const schedule = selected ? await loadTechSchedule(req, selected.shortName) : null;

	return (
		<main className={styles.page}>
			<h1 className={styles.noPrint}>Tech Checklist</h1>
			<Checklist
				events={events.map((event) => event.shortName)}
				selectedEvent={selected?.shortName ?? null}
				eventName={schedule?.event.shortName ?? null}
				eventLogo={selected?.logo ?? null}
				timezone={schedule?.event.timezone ?? "Australia/Melbourne"}
				generatedAt={schedule?.generatedAt ?? null}
				items={schedule?.items ?? []}
			/>
		</main>
	);
}
