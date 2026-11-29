import { getPayload } from "payload";
import configPromise from "#payload-config";
import { Checklist } from "./checklist";
import styles from "./page.module.css";

export default async function TechChecklistPage() {
	const payload = await getPayload({ config: configPromise });

	const eventsResult = await payload.find({
		collection: "events",
		where: { "scheduleMetadata.published": { equals: true } },
		pagination: false,
		depth: 0,
	});

	const events = eventsResult.docs
		.map((event) => ({
			id: event.id,
			shortName: event.shortName,
			startDate: event.timeSettings?.startTime ?? "",
			logo: typeof event.media?.logo === "object" ? (event.media?.logo?.url) : undefined,
		}))
		.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

	console.log(events);

	return (
		<div className={styles.page}>
			<h1 className={styles.noPrint}>Tech Checklist</h1>
			<Checklist events={events} />
		</div>
	);
}
