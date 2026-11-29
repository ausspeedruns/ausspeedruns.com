import type { TextField } from "payload";

type AutocompleteTextFieldOptions = Omit<Partial<TextField>, "type" | "hasMany" | "name"> & {
	name: string;
	suggestions: readonly string[];
};

/** Text field with Payload-styled preset suggestions in the admin UI while allowing arbitrary freeform values. */
export function autocompleteTextField({ admin, suggestions, ...options }: AutocompleteTextFieldOptions): TextField {
	return {
		type: "text",
		...options,
		admin: {
			...admin,
			components: {
				...admin?.components,
				Field: {
					path: "./components/admin/AutocompleteTextField/AutocompleteTextField#AutocompleteTextField",
					clientProps: {
						suggestions: [...suggestions],
					},
				},
			},
		},
	} as TextField;
}
