import type { ImageMetadata } from "astro";
import { z } from "astro/zod";
import data from "./projects.json";

const imageModules = import.meta.glob<{ default: ImageMetadata }>(
	"/src/assets/images/projects/*.{png,jpg,jpeg,avif,webp}",
	{ eager: true },
);

const imagesByName = new Map<string, ImageMetadata>(
	Object.entries(imageModules).map(([path, mod]) => [
		path.split("/").pop() as string,
		mod.default,
	]),
);

const projectSchema = z.object({
	name: z.string(),
	group: z
		.enum(["professional", "independent", "archive"])
		.default("independent"),
	category: z.string().optional(),
	role: z.string().optional(),
	dates: z.string().optional(),
	description: z.string(),
	image: z.string().optional(),
	imageAlt: z.string().optional(),
	url: z.url().optional(),
	articlePath: z.string().startsWith("/post/").optional(),
	status: z.enum(["active", "discontinued"]).optional(),
	techStack: z.array(z.string()).default([]),
	featuredOrder: z.number().int().nonnegative().default(0),
});

const rawProjects = z.array(projectSchema).parse(data);

export type Project = z.infer<typeof projectSchema> & {
	imageAsset: ImageMetadata | null;
};

export const projects: Project[] = rawProjects.map((p) => ({
	...p,
	imageAsset: p.image ? imagesByName.get(p.image) ?? null : null,
}));

export const featuredProjects = projects
	.filter((project) => project.featuredOrder > 0)
	.sort((a, b) => a.featuredOrder - b.featuredOrder);
