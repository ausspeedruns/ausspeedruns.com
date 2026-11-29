export function filterSuggestions(suggestions: readonly string[], query: string): string[] {
	const trimmed = query.trim().toLowerCase();
	if (!trimmed) return [...suggestions];

	const prefixMatches: string[] = [];
	const substringMatches: string[] = [];

	for (const item of suggestions) {
		const lower = item.toLowerCase();
		if (lower.startsWith(trimmed)) {
			prefixMatches.push(item);
		} else if (lower.includes(trimmed)) {
			substringMatches.push(item);
		}
	}

	return [...prefixMatches, ...substringMatches];
}
