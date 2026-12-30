// Builds the site from content/ into dist/. Run with: node build.js
const fs = require("fs");
const path = require("path");

const root = __dirname;
const out = path.join(root, "dist");
const readJson = file => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const site = readJson("content/site.json");

const esc = value => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

// A blank line in the editor starts a new paragraph.
const paragraphs = value => String(value ?? "")
  .split(/\n\s*\n/)
  .filter(p => p.trim())
  .map(p => `<p>${esc(p.trim())}</p>`)
  .join("\n");

const webUrl = value => /^https?:\/\//i.test(String(value ?? "").trim()) ? String(value).trim() : "";

// Uploaded images are stored as /images/...; keep them relative so dist/ opens from disk.
const asset = value => String(value ?? "").replace(/^\//, "");

const icons = {
  x: ["X", "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"],
  facebook: ["Facebook", "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"],
  instagram: ["Instagram", "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.25-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z"],
  tiktok: ["TikTok", "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"]
};

// YouTube and Vimeo links play on the page; any other link opens in a new tab.
function videoFrame(url, title) {
  const link = webUrl(url);
  if (!link) return '<div class="video-frame">Video coming soon</div>';
  const youtube = link.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
  const vimeo = link.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  const embed = youtube ? `https://www.youtube-nocookie.com/embed/${youtube[1]}`
    : vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : "";
  return embed
    ? `<iframe class="video-frame" src="${embed}" title="${esc(title)}" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`
    : `<a class="video-frame" href="${esc(link)}" target="_blank" rel="noopener">Watch video</a>`;
}

function page({ title, description, home, body }) {
  const to = id => `${home}#${id}`;
  const notice = site.notice?.show
    ? `<div class="notice" role="note">${esc(site.notice.text)}</div>\n\n` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="styles.css">
</head>
<body>

${notice}<header>
<div class="wrap">
<a class="brand" href="${home || "#top"}"><img src="${esc(asset(site.logo))}" alt="${esc(site.businessName)}"></a>
<nav>
<a href="${to("about")}">About</a>
<a href="${to("services")}">Services</a>
<a href="${to("videos")}">Videos</a>
<a href="blog.html">Blog</a>
<a href="${to("contact")}">Contact</a>
</nav>
</div>
</header>

<main id="top">
${body}
</main>

<footer>
${esc(site.businessName)} &middot; ${esc(site.email)}
</footer>

</body>
</html>
`;
}

// Formspree delivers the submissions. The form stays hidden until form.endpoint is set.
// See README.md for the note about FormSubmit.
function contactForm() {
  const { form = {} } = site;
  const endpoint = String(form.endpoint ?? "").trim();
  if (!form.show || !/^https:\/\/formspree\.io\/f\/\w+$/.test(endpoint)) return "";

  const question = (q, i) => {
    const id = `q${i}`;
    const attrs = `id="${id}" name="${esc(q.label)}"${q.required ? " required" : ""}`;
    const choices = (q.choices || []).filter(Boolean);
    const input = choices.length
      ? `<select ${attrs}>
<option value="">Choose one</option>
${choices.map(c => `<option>${esc(c)}</option>`).join("\n")}
</select>`
      : q.long ? `<textarea ${attrs} rows="4"></textarea>` : `<input ${attrs} type="text">`;
    return `<label for="${id}">${esc(q.label)}</label>\n${input}`;
  };

  return `<form class="contact-form" action="${esc(endpoint)}" method="POST">
<p>${esc(form.intro)}</p>
<input type="hidden" name="_subject" value="New website inquiry">
<input type="text" name="_gotcha" class="honey" tabindex="-1" autocomplete="off" aria-hidden="true">

<label for="name">Name</label>
<input id="name" name="name" type="text" autocomplete="name" required>
<label for="email">Email</label>
<input id="email" name="email" type="email" autocomplete="email" required>

${(form.questions || []).map(question).join("\n")}

<button class="button" type="submit">${esc(form.button || "Send")}</button>
</form>
<p>Prefer email?</p>`;
}

function homePage() {
  const { hero = {}, about = {}, services = {}, videos = {}, contact = {}, social = {} } = site;

  const serviceCards = (services.items || []).map(s => `<div class="service-card">
<h3>${esc(s.title)}</h3>
${paragraphs(s.text)}
</div>`).join("\n\n");

  const videoCards = (videos.items || []).map(v => `<div>
${videoFrame(v.url, v.title)}
<h3>${esc(v.title)}</h3>
</div>`).join("\n\n");

  const socialLinks = Object.entries(icons)
    .filter(([key]) => webUrl(social[key]))
    .map(([key, [label, d]]) => `<li><a href="${esc(webUrl(social[key]))}" target="_blank" rel="noopener">
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${label}</a></li>`).join("\n");

  return page({
    title: site.pageTitle,
    description: site.searchDescription,
    home: "",
    body: `
<section class="hero">
<div class="wrap">
<h1>${esc(hero.heading)}</h1>
${paragraphs(hero.text)}
<a class="button" href="#contact">${esc(hero.button)}</a>
</div>
</section>

<section class="about" id="about">
<div class="wrap">
<h2>${esc(about.heading)}</h2>
${paragraphs(about.text)}
</div>
</section>

<section id="services">
<div class="wrap">
<h2>${esc(services.heading)}</h2>
<div class="cards">

${serviceCards}

</div>
</div>
</section>

<section class="videos" id="videos">
<div class="wrap">
<h2>${esc(videos.heading)}</h2>
<div class="cards">

${videoCards}

</div>
</div>
</section>

<section class="contact" id="contact">
<div class="wrap">
<h2>${esc(contact.heading)}</h2>
${paragraphs(contact.text)}
${contactForm()}
<p><a class="button" href="mailto:${esc(site.email)}">${esc(contact.button)}</a></p>
${socialLinks ? `
<h3>Follow Along</h3>
<ul class="social">
${socialLinks}
</ul>` : ""}
</div>
</section>
`
  });
}

function blogPage() {
  const dir = path.join(root, "content/posts");
  const posts = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
    .filter(file => file.endsWith(".json"))
    .map(file => readJson(`content/posts/${file}`))
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

  const showDate = date => date
    ? new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" })
    : "Coming soon";

  // The body is HTML written by the site's own editor, so it is inserted as is.
  const articles = posts.map(p => `<article class="post">
<p class="post-date">${esc(showDate(p.date))}</p>
<h3>${esc(p.title)}</h3>
${String(p.body || "").replace(/(src=")\/images\//g, "$1images/")}
</article>`).join("\n\n");

  return page({
    title: `Blog | ${site.businessName}`,
    description: `Fitness tips and updates from ${site.businessName}.`,
    home: "index.html",
    body: `
<section>
<div class="wrap">
<h2>${esc(site.blog?.heading)}</h2>
<p class="section-note">${esc(site.blog?.intro)}</p>

${articles || '<p class="section-note">Posts coming soon.</p>'}

</div>
</section>
`
  });
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
fs.writeFileSync(path.join(out, "index.html"), homePage());
fs.writeFileSync(path.join(out, "blog.html"), blogPage());
fs.copyFileSync(path.join(root, "styles.css"), path.join(out, "styles.css"));
fs.cpSync(path.join(root, "images"), path.join(out, "images"), { recursive: true });
console.log("Built dist/");
