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
	category: z.string().optional(),
	role: z.string().optional(),
	description: z.string(),
	image: z.string(),
	url: z.url(),
	articlePath: z.string().startsWith("/post/").optional(),
	status: z.enum(["active", "stepped down", "discontinued"]),
	techStack: z.array(z.string()),
	featured: z.boolean().optional().default(false),
});

const rawProjects = z.array(projectSchema).parse(data);

export type Project = z.infer<typeof projectSchema> & {
	imageAsset: ImageMetadata | null;
};

export const projects: Project[] = rawProjects.map((p) => ({
	...p,
	imageAsset: imagesByName.get(p.image) ?? null,
}));

export const featuredProjects = projects.filter((p) => p.featured);
export const selectedProjects = featuredProjects.filter((p) => p.category);
