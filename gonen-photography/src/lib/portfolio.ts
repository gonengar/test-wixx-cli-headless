// Data-access helpers for the Wix Portfolio backend.
// Managed-Astro auth is ambient — no client, no clientId. Every read is wrapped
// so an SSR failure degrades to an empty list instead of throwing (which would
// truncate the response mid-stream). Public read: no auth.elevate.
import {
	collections as collectionsModule,
	projects as projectsModule,
	projectItems as projectItemsModule,
} from "@wix/portfolio";

export type Collection = NonNullable<
	Awaited<ReturnType<typeof collectionsModule.listCollections>>["collections"]
>[number];

export type Project = NonNullable<
	Awaited<ReturnType<typeof projectsModule.listProjects>>["projects"]
>[number];

export type ProjectItem = NonNullable<
	Awaited<ReturnType<typeof projectItemsModule.listProjectItems>>["items"]
>[number];

/** All visible projects + collections. Collections sorted by their sortOrder. */
export async function loadPortfolio(): Promise<{
	projects: Project[];
	collections: Collection[];
}> {
	let projects: Project[] = [];
	let collections: Collection[] = [];

	try {
		const res = await projectsModule.listProjects();
		projects = (res.projects ?? []).filter((p) => !p.hidden);
	} catch (err) {
		console.error("[portfolio] listProjects failed", err);
	}

	try {
		const res = await collectionsModule.listCollections();
		collections = (res.collections ?? [])
			.filter((c) => !c.hidden)
			.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
	} catch (err) {
		console.error("[portfolio] listCollections failed", err);
	}

	return { projects, collections };
}

/** Projects that belong to a given collection id (client-side filter). */
export function projectsInCollection(
	projects: Project[],
	collectionId: string | null | undefined,
): Project[] {
	if (!collectionId) return [];
	return projects.filter((p) => p.collectionIds?.includes(collectionId));
}

/** Owner-added media items for a project's detail gallery. */
export async function loadProjectItems(
	projectId: string | null | undefined,
): Promise<ProjectItem[]> {
	if (!projectId) return [];
	try {
		const res = await projectItemsModule.listProjectItems(projectId);
		return res.items ?? [];
	} catch (err) {
		console.error("[portfolio] listProjectItems failed", err);
		return [];
	}
}
