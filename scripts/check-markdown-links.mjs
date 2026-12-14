import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { posix as path } from 'node:path';
import GithubSlugger from 'github-slugger';
import { toString } from 'mdast-util-to-string';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

const markdown = unified().use(remarkParse).use(remarkGfm);
const mdx = markdown().use(remarkMdx);

function parseDocument(file, source) {
  const parser = /\.mdx$/i.test(file) ? mdx : markdown;
  const slugger = new GithubSlugger();
  const headings = new Set();
  const links = [];

  function visit(node) {
    if (node.type === 'heading') {
      headings.add(slugger.slug(toString(node, { includeHtml: false, includeImageAlt: false })));
    }
    // Reference links and images store their destination on the definition.
    if (['link', 'image', 'definition'].includes(node.type)) {
      links.push({ url: node.url, ...node.position.start });
    }
    node.children?.forEach(visit);
  }

  visit(parser.parse({ path: file, value: source }));
  return { headings, links };
}

export function checkMarkdownLinks(files, read) {
  // Git's spelling is authoritative even on case-insensitive filesystems.
  const targets = new Set(files);
  const documents = new Map();
  for (const file of files) {
    for (let dir = path.dirname(file); !targets.has(dir); dir = path.dirname(dir)) {
      targets.add(dir);
    }
    // Archived plans remain valid destinations, but their historical links may be obsolete.
    if (/\.mdx?$/i.test(file) && !file.startsWith('docs/archive/')) {
      documents.set(file, parseDocument(file, read(file)));
    }
  }

  const errors = [];
  let checked = 0;
  for (const [file, { links }] of documents) {
    for (const { url, line, column } of links) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url)) continue;
      const [location, fragment] = url.split(/#(.*)/s);
      const [pathname] = location.split('?');
      // Root-relative MDX links are app routes, except for the static image tree.
      const sitePath = /\.mdx$/i.test(file) && pathname.startsWith('/');
      if (sitePath && !pathname.startsWith('/images/')) continue;

      checked++;
      const report = (reason) => errors.push(`${file}:${line}:${column} ${reason} — ${url}`);
      let destination, anchor;
      try {
        destination = decodeURIComponent(pathname);
        anchor = decodeURIComponent(fragment ?? '');
      } catch {
        report('Invalid URL encoding');
        continue;
      }
      const base = sitePath ? 'public' : destination.startsWith('/') ? '.' : path.dirname(file);
      const target = destination ? path.join(base, destination).replace(/\/$/, '') : file;
      if (!targets.has(target)) {
        report('Missing path');
      } else if (anchor && documents.has(target) && !documents.get(target).headings.has(anchor)) {
        report('Missing heading');
      }
    }
  }
  return { errors, checked, documents: documents.size };
}

if (import.meta.main) {
  const files = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    {
      encoding: 'utf8',
    }
  )
    .split('\0')
    .filter((file) => file && existsSync(file));
  const result = checkMarkdownLinks(files, (file) => readFileSync(file, 'utf8'));
  for (const error of result.errors) console.error(error);
  console.log(
    `Checked ${result.checked} local links in ${result.documents} documents. ${result.errors.length} errors.`
  );
  if (result.errors.length) process.exitCode = 1;
}
