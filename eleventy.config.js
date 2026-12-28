import fs from "node:fs";
import path from "node:path";
import { load as loadYaml } from "js-yaml";
import markdownIt from "markdown-it";

const md = markdownIt({
  html: false,
  linkify: true,
  typographer: true,
});

const THREADS_DIR = "content/threads";
const PODCASTS_DIR = "content/podcasts";

function parseFrontMatter(raw, filePath) {
  const normalized = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing YAML front matter in ${filePath}`);
  }
  const data = loadYaml(match[1]) || {};
  return { data, body: match[2].trim() };
}

function asArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function slugFromFilename(file) {
  return file.replace(/\.(md|ya?ml)$/i, "");
}

function readThreads() {
  if (!fs.existsSync(THREADS_DIR)) return [];
  return fs
    .readdirSync(THREADS_DIR)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
    .map((file) => {
      const filePath = path.join(THREADS_DIR, file);
      const { data, body } = parseFrontMatter(fs.readFileSync(filePath, "utf8"), filePath);
      const slug = data.slug || slugFromFilename(file);
      const entries = asArray(data.entries).map((entry, index) => ({
        ...entry,
        id: entry.id || `${slug}-entry-${index + 1}`,
        sources: asArray(entry.sources),
        links: entry.links || {},
      }));
      entries.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
      return {
        ...data,
        slug,
        tags: asArray(data.tags),
        shows: asArray(data.shows),
        entries,
        left: {
          heading: data.left?.heading || "One side",
          summary: data.left?.summary || "",
          claims: asArray(data.left?.claims),
        },
        center: {
          heading: data.center?.heading || "Most data-supported position",
          summary: data.center?.summary || "",
          position: data.center?.position || "",
          sources: asArray(data.center?.sources),
        },
        right: {
          heading: data.right?.heading || "Opposite side",
          summary: data.right?.summary || "",
          claims: asArray(data.right?.claims),
        },
        bodyHtml: body ? md.render(body) : "",
        file,
      };
    })
    .sort((a, b) => String(b.updated || "").localeCompare(String(a.updated || "")));
}

function readPodcasts() {
  if (!fs.existsSync(PODCASTS_DIR)) return [];
  return fs
    .readdirSync(PODCASTS_DIR)
    .filter((file) => /\.ya?ml$/i.test(file) && !file.startsWith("_"))
    .map((file) => {
      const filePath = path.join(PODCASTS_DIR, file);
      const data = loadYaml(fs.readFileSync(filePath, "utf8")) || {};
      return {
        ...data,
        slug: data.slug || slugFromFilename(file),
        links: data.links || {},
      };
    })
    .sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")));
}

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });
  eleventyConfig.addPassthroughCopy({ "src/static": "." });

  eleventyConfig.addWatchTarget("content/");
  eleventyConfig.addWatchTarget("src/css/");
  eleventyConfig.addWatchTarget("src/js/");

  eleventyConfig.addGlobalData("threads", readThreads);
  eleventyConfig.addGlobalData("podcasts", readPodcasts);

  eleventyConfig.addFilter("podcastBySlug", (podcasts, slug) =>
    (podcasts || []).find((podcast) => podcast.slug === slug)
  );

  eleventyConfig.addFilter("showTitles", (slugs, podcasts) =>
    asArray(slugs).map((slug) => {
      const podcast = (podcasts || []).find((item) => item.slug === slug);
      return podcast ? podcast.title : slug;
    })
  );

  eleventyConfig.addFilter("allTags", (threads) =>
    uniqueSorted((threads || []).flatMap((thread) => thread.tags || []))
  );

  eleventyConfig.addFilter("allShows", (threads) =>
    uniqueSorted((threads || []).flatMap((thread) => thread.shows || []))
  );

  eleventyConfig.addFilter("episodesForShow", (threads, slug) => {
    const episodes = [];
    for (const thread of threads || []) {
      for (const entry of thread.entries || []) {
        if (entry.podcast === slug) {
          episodes.push({
            ...entry,
            threadTitle: thread.title,
            threadSlug: thread.slug,
            threadExample: Boolean(thread.example),
          });
        }
      }
    }
    return episodes.sort((a, b) =>
      String(b.episode_date || b.date || "").localeCompare(String(a.episode_date || a.date || ""))
    );
  });

  eleventyConfig.addFilter("formatDate", (value) => {
    if (!value) return "";
    const date = value instanceof Date ? value : new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(date);
  });

  eleventyConfig.addFilter("hasUrl", (value) => typeof value === "string" && /^https?:\/\//i.test(value));

  eleventyConfig.addFilter("markdown", (value) => (value ? md.render(String(value)) : ""));

  eleventyConfig.addFilter("nl2br", (value) =>
    String(value || "")
      .split(/\n{2,}/)
      .map((para) => `<p>${md.utils.escapeHtml(para).replace(/\n/g, "<br>")}</p>`)
      .join("")
  );

  return {
    dir: {
      input: "src",
      includes: "_includes",
      output: "_site",
    },
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    templateFormats: ["njk", "html"],
  };
}
