// @vitest-environment node
import { describe, expect, it } from "vitest";

import { filterSuggestions } from "#components/admin/AutocompleteTextField/filterSuggestions.ts";
import { autocompleteTextField } from "#fields/autocompleteText.ts";
import { RUN_LAYOUTS } from "#utilities/schedule/constants.ts";

describe("filterSuggestions", () => {
	it("returns all suggestions when query is empty or whitespace", () => {
		expect(filterSuggestions(RUN_LAYOUTS, "")).toEqual([...RUN_LAYOUTS]);
		expect(filterSuggestions(RUN_LAYOUTS, "   ")).toEqual([...RUN_LAYOUTS]);
	});

	it("matches case-insensitively and ranks prefix matches before substring matches", () => {
		expect(filterSuggestions(RUN_LAYOUTS, "widescreen")).toEqual([
			"Widescreen",
			"Widescreen-2",
			"Widescreen-3",
			"Widescreen-4",
			"Widescreen-2-Bingo",
			"Standard-Widescreen",
		]);
	});

	it("returns an empty list when no suggestion matches (allowing freeform input)", () => {
		expect(filterSuggestions(RUN_LAYOUTS, "Custom-6-Player")).toEqual([]);
	});
});

describe("autocompleteTextField", () => {
	it("builds a text field with the AutocompleteTextField component and suggestions clientProps", () => {
		const field = autocompleteTextField({
			name: "layout",
			suggestions: RUN_LAYOUTS,
			admin: { description: "Stream layout" },
		});

		expect(field.type).toBe("text");
		expect(field.name).toBe("layout");
		expect(field.admin?.description).toBe("Stream layout");
		expect(field.admin?.components?.Field).toEqual({
			path: "./components/admin/AutocompleteTextField/AutocompleteTextField#AutocompleteTextField",
			clientProps: {
				suggestions: [...RUN_LAYOUTS],
			},
		});
	});
});
