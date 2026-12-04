import { describe, expect, it } from "vitest";
import { getProductAvailability, getUnavailableMessage } from "#utilities/productAvailability.ts";

const now = new Date("2026-06-01T00:00:00Z");

describe("getProductAvailability", () => {
	it("is available with no dates set", () => {
		expect(getProductAvailability({}, now)).toBe("available");
	});

	it("is available inside the window", () => {
		expect(
			getProductAvailability(
				{ availableFrom: "2026-05-01T00:00:00Z", availableUntil: "2026-07-01T00:00:00Z" },
				now,
			),
		).toBe("available");
	});

	it("is upcoming before availableFrom", () => {
		expect(getProductAvailability({ availableFrom: "2026-06-02T00:00:00Z" }, now)).toBe("upcoming");
	});

	it("has ended once availableUntil is reached", () => {
		expect(getProductAvailability({ availableUntil: now.toISOString() }, now)).toBe("ended");
	});
});

describe("getUnavailableMessage", () => {
	it("shows the start date in Melbourne time for upcoming products", () => {
		expect(getUnavailableMessage({ availableFrom: "2026-06-02T00:00:00Z" }, now)).toMatch(
			/^On sale from 2 June? 2026,? 10:00/,
		);
	});

	it("says ended products are no longer on sale", () => {
		expect(getUnavailableMessage({ availableUntil: "2026-05-01T00:00:00Z" }, now)).toBe("No longer on sale.");
	});

	it("returns nothing for available products", () => {
		expect(getUnavailableMessage({}, now)).toBeUndefined();
	});
});
