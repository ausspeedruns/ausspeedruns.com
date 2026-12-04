import type { Block, Field } from "payload";
import {
	BlocksFeature,
	EXPERIMENTAL_TableFeature,
	FixedToolbarFeature,
	InlineToolbarFeature,
	lexicalEditor,
} from "@payloadcms/richtext-lexical";

import { MediaBlock } from "#blocks/MediaBlock/config.ts";

const popupFields = (): Field[] => [
	{
		name: "label",
		type: "text",
		required: true,
		admin: { description: "Text that opens the popup, e.g. 'Sizing chart'." },
	},
	{
		name: "title",
		type: "text",
		admin: { description: "Popup heading. Defaults to the label." },
	},
	{
		name: "content",
		type: "richText",
		required: true,
		editor: lexicalEditor({
			features: ({ defaultFeatures }) => [
				...defaultFeatures,
				EXPERIMENTAL_TableFeature(),
				BlocksFeature({ blocks: [MediaBlock] }),
				FixedToolbarFeature(),
				InlineToolbarFeature(),
			],
		}),
	},
];

export const PopupLink: Block = {
	slug: "popupLink",
	interfaceName: "PopupLinkBlock",
	labels: { singular: "Popup Link", plural: "Popup Links" },
	fields: popupFields(),
};

export const PopupButton: Block = {
	slug: "popupButton",
	interfaceName: "PopupButtonBlock",
	labels: { singular: "Popup Button", plural: "Popup Buttons" },
	fields: [
		...popupFields(),
		{
			name: "variant",
			type: "select",
			defaultValue: "default",
			options: [
				{ label: "Outline", value: "default" },
				{ label: "Filled", value: "filled" },
				{ label: "Subtle", value: "subtle" },
			],
		},
	],
};
