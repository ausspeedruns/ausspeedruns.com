import type { Block } from "payload";

export const ProductBlockConfig: Block = {
	slug: "productBlock",
	imageURL: "/block-thumbnails/productBlock.webp",
	imageAltText: "Merch product cards",
	interfaceName: "ProductBlock",
	fields: [
		{
			name: "title",
			type: "text",
			label: "Title",
			defaultValue: "Products",
		},
		{
			name: "products",
			type: "relationship",
			relationTo: "products",
			hasMany: true,
			required: true,
			label: "Products",
		},
		{
			name: "showDescription",
			type: "checkbox",
			label: "Show Description",
			defaultValue: true,
		},
		{
			name: "showVariants",
			type: "checkbox",
			label: "Show Variants",
			defaultValue: true,
		},
		{
			name: "showUnavailable",
			type: "checkbox",
			label: "Show Unavailable Products",
			defaultValue: true,
			admin: {
				description:
					"Show products outside their availability window with an 'On sale from…' or 'No longer on sale' message instead of hiding them.",
			},
		},
		{
			name: "ctaLabel",
			type: "text",
			label: "Purchase Button Label",
			defaultValue: "Buy with Stripe",
		},
	],
};
