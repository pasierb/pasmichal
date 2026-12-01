import { type CollectionEntry, getCollection } from "astro:content";

const featuredPostIds = [
	"trust-and-verify-ai-validation-layer",
	"one-task-one-worktree-one-agent-why-i-built-heft",
	"ai-is-making-me-dumb-and-lazy",
	"how-i-got-to-google-as-a-self-taught-software-engineer",
];

export async function getFeaturedPosts() {
	const published = await getCollection("post", ({ data }) => !data.draft);
	const postsById = new Map(published.map((post) => [post.id, post]));
	return featuredPostIds.flatMap((id) => postsById.get(id) ?? []);
}

export function postHref(post: CollectionEntry<"post">) {
	return post.data.externalUrl ?? `/post/${post.id}`;
}
