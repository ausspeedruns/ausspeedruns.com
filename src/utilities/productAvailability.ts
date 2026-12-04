import type { Product } from "#payload-types.ts";

export type ProductAvailabilityStatus = "available" | "upcoming" | "ended";

export function getProductAvailability(
	product: Pick<Product, "availableFrom" | "availableUntil">,
	now: Date = new Date(),
): ProductAvailabilityStatus {
	if (product.availableFrom && new Date(product.availableFrom) > now) return "upcoming";
	if (product.availableUntil && new Date(product.availableUntil) <= now) return "ended";
	return "available";
}

export function getUnavailableMessage(
	product: Pick<Product, "availableFrom" | "availableUntil">,
	now: Date = new Date(),
): string | undefined {
	const status = getProductAvailability(product, now);
	if (status === "upcoming" && product.availableFrom) {
		const date = new Intl.DateTimeFormat("en-AU", {
			dateStyle: "medium",
			timeStyle: "short",
			timeZone: "Australia/Melbourne",
		}).format(new Date(product.availableFrom));
		return `On sale from ${date}`;
	}
	if (status === "ended") return "No longer on sale.";
	return undefined;
}
