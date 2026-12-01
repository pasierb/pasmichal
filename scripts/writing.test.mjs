import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

// Start an Astro server and run WRITING_TEST_URL=http://localhost:4321 node --test scripts/writing.test.mjs.
const baseURL = process.env.WRITING_TEST_URL;
const executablePath = process.env.WRITING_TEST_CHROMIUM;
const previewRequired = {
	skip: !baseURL && "Set WRITING_TEST_URL to the Astro server URL",
};

test(
	"writing archive preserves chronology and filters by keyboard",
	previewRequired,
	async (t) => {
		const browser = await chromium.launch({ executablePath });
		t.after(() => browser.close());
		const options = { baseURL, viewport: { width: 360, height: 780 } };
		const fallback = await browser.newPage({
			...options,
			javaScriptEnabled: false,
		});
		await fallback.goto("/posts", { waitUntil: "domcontentloaded" });
		assert.equal(
			await fallback.getByLabel("Filter by category").isVisible(),
			false,
		);

		const archivedDates = await fallback
			.locator("#writing-results time")
			.evaluateAll((dates) =>
				dates.map((date) => date.getAttribute("datetime")),
			);
		assert.ok(archivedDates.length > 4);
		assert.deepEqual(archivedDates, archivedDates.toSorted().reverse());
		assert.deepEqual(
			await fallback
				.getByRole("region", { name: "Start here" })
				.getByRole("link")
				.evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
			[
				"/post/trust-and-verify-ai-validation-layer",
				"/post/one-task-one-worktree-one-agent-why-i-built-heft",
				"/post/ai-is-making-me-dumb-and-lazy",
				"/post/how-i-got-to-google-as-a-self-taught-software-engineer",
			],
		);

		const page = await browser.newPage(options);
		await page.goto("/posts", { waitUntil: "domcontentloaded" });
		const filter = page.getByLabel("Filter by category");
		const status = page.getByRole("status");
		const visiblePosts = page.locator("[data-writing-category]:visible");
		await filter.waitFor();
		assert.equal(await visiblePosts.count(), archivedDates.length);
		await filter.focus();
		await page.keyboard.press("End");
		assert.equal(await filter.inputValue(), "Personal");
		const filtered = await visiblePosts.evaluateAll((posts) =>
			posts.map((post) => post.getAttribute("data-writing-category")),
		);
		assert.ok(filtered.length > 0);
		assert.ok(filtered.every((category) => category === "Personal"));
		assert.match(await status.innerText(), /\d+ articles?/);
		assert.equal(
			await page.locator("#writing-results section:visible").count(),
			await page
				.locator(
					"#writing-results section:visible [data-writing-category]:visible",
				)
				.evaluateAll(
					(posts) => new Set(posts.map((post) => post.closest("section"))).size,
				),
		);

		await filter.evaluate((select) => select.add(new Option("Empty", "Empty")));
		await filter.selectOption("Empty");
		assert.equal(await visiblePosts.count(), 0);
		assert.equal(await status.innerText(), "No articles in this category.");
		await page.keyboard.press("Home");
		assert.equal(await filter.inputValue(), "");
		assert.equal(await visiblePosts.count(), archivedDates.length);
		assert.equal(
			await page.evaluate(() => document.documentElement.scrollWidth),
			360,
		);
	},
);

test(
	"article keeps its headings, media, and author links readable on mobile",
	previewRequired,
	async (t) => {
		const browser = await chromium.launch({ executablePath });
		t.after(() => browser.close());
		const page = await browser.newPage({
			baseURL,
			viewport: { width: 360, height: 780 },
		});
		await page.goto("/post/cloudflare-workers-kv-caveats", {
			waitUntil: "domcontentloaded",
		});
		assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
		const contents = page.getByRole("navigation", { name: "On this page" });
		const firstHeading = await contents
			.getByRole("link")
			.first()
			.getAttribute("href");
		assert.ok(firstHeading?.startsWith("#"));
		assert.equal(
			await page.evaluate(
				(hash) => !!document.getElementById(decodeURIComponent(hash.slice(1))),
				firstHeading,
			),
			true,
		);
		assert.ok((await page.locator("article img").count()) > 1);

		await page.goto("/post/adk-sub-agents-vs-agent-tool", {
			waitUntil: "domcontentloaded",
		});
		const code = page.locator('article pre[data-language="python"]');
		assert.ok((await code.count()) > 0);
		assert.ok(
			await code.evaluateAll((blocks) =>
				blocks.some((block) => block.scrollWidth > block.clientWidth),
			),
		);
		assert.equal(
			await page.evaluate(() => document.documentElement.scrollWidth),
			360,
		);
		const author = page.getByRole("complementary", {
			name: "Michał Pasierbski",
		});
		const about = author.getByRole("link", { name: "About me" });
		await about.focus();
		assert.equal(await about.getAttribute("href"), "/about");
		assert.equal(
			await about.evaluate((link) => getComputedStyle(link).outlineStyle),
			"solid",
		);
		assert.equal(
			await author
				.getByRole("link", { name: "See my work" })
				.getAttribute("href"),
			"/projects",
		);
	},
);
