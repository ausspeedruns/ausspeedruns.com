import { z } from "zod";

export const scheduleItemSchema = z.object({
	id: z.number(),
	type: z.string().optional(),
	game: z.union([z.number(), z.object({ name: z.string() }), z.null()]).optional(),
	category: z.string().nullable().optional(),
	platform: z.string().nullable().optional(),
	isRace: z.boolean().nullable().optional(),
	isCoop: z.boolean().nullable().optional(),
	estimate: z.string(),
	scheduledTime: z.string().nullable().optional(),
	runners: z
		.array(
			z.union([
				z.string(),
				z.object({
					id: z.string(),
					username: z.string(),
					pronouns: z.string().optional(),
					socials: z.object({ twitch: z.string().optional() }).nullable().optional(),
				}),
			]),
		)
		.nullable()
		.optional(),
	otherRunners: z.string().nullable().optional(),
	techPlatform: z.string().nullable().optional(),
	specialRequirements: z.string().nullable().optional(),
	layout: z.string().nullable().optional(),
});

export const scheduleSchema = z.array(scheduleItemSchema);

export type ScheduleItem = z.infer<typeof scheduleItemSchema>;
