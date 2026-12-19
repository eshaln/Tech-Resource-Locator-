# Tech Resources Locator

## About the Project

**Tech Resources Locator** is a static directory for finding resources, following a learning path and choosing a practice project. New to programming? Start with [Computer Science](categories.html?topic=cs).

The idea behind this project was simple: while learning HTML and CSS, we wanted to build something practical rather than just create another collection of practice pages.

The website provides a directory of resources across different technology fields, making it easier for students, beginners, and tech enthusiasts to discover useful platforms, tools, and learning materials.

The project began as an HTML and CSS exercise. JavaScript now renders the catalog and tracks learning locally.

## Features

- Browse eight subject groups, four focused subtopics and a project for each category.
- Combine keyword, skill, pricing, format, certificate, language and practice filters on Platforms.
- Save a checklist, mark resources and projects complete, and resume unfinished saved or recently viewed material.
- Read access and reuse notes in each card. Estimated study bands are editorial guidance. Unknown terms need confirmation with the provider.

## Website Structure

The website consists of the following pages:

| Page              | Description                                        |
| ----------------- | -------------------------------------------------- |
| `index.html`      | Landing page and introduction to the project       |
| `categories.html` | Overview of technology categories                  |
| `platforms.html`  | Directory of useful technology platforms           |
| `about.html`      | Information about the project and its contributors |
| `contact.html`    | Contact page                                       |
| `submit.html`     | Structured resource suggestion form                |

### Technology-Specific Pages

New categories use `categories.html?topic=<id>`. The original URLs remain available.

- `AI.html` – Artificial Intelligence
- `Cyber.html` – Cybersecurity
- `Database.html` – Database technologies
- `Game.html` – Game Development
- `Software.html` – Software Development
- `Web.html` – Web Development
- `SystemDesign.html` - System Design
- `Blockchain.html` - Blockchain
- `Fintech.html` - Fintech
- `CloudDevOps.html` - Cloud and DevOps
- `DataEngineering.html` - Data Engineering
- `Mobile.html` - Mobile Development

## Technologies Used

| Technology | Purpose                                 |
| ---------- | --------------------------------------- |
| HTML5      | Website structure and content           |
| CSS3       | Styling, layouts, and responsive design |
| JavaScript | Catalog, filters, progress and forms    |

The project was built using plain HTML, CSS, and JavaScript without relying on frontend frameworks or libraries.

## Contributors

This project was collaboratively developed by:

- **Asra Fatma**
- **Eshal Naeem Raja**
- **Ahmad Albash Zia**

Each contributor participated in building the website as part of our journey into frontend web development.

## What We Learned

Through this project, we gained practical experience with:

- Structuring multi-page websites using HTML.
- Styling web pages using CSS.
- Working with layouts and responsive design.
- Connecting multiple pages through navigation.
- Adding basic interactivity with JavaScript.
- Collaborating on a shared project using Git and GitHub.
- Turning a simple idea into a functional website.

## Run Locally

You can explore the project on your local machine:

1. Clone the repository:

   ```bash
   git clone https://github.com/eshaln/Tech-Resource-Locator-.git
   ```

2. Navigate to the project directory:

   ```bash
   cd Tech-Resource-Locator-
   ```

3. Open `index.html` in your browser.

No build step is required. Enable JavaScript. For shared progress across pages, run `python -m http.server 8000 --bind 127.0.0.1` in the repository and open [the local site](http://127.0.0.1:8000/). Browsers can isolate storage for individual files opened directly. Saved IDs, completed items, projects and up to 30 recent resources stay in local storage under `trl.learning.v1`. Clearing site data removes them.

## Maintaining the catalog

Edit the JSON object assigned to `window.catalog` in `resources.js`. This script works from disk without a JSON fetch. Keep IDs stable. Add categories to the same entry for cross-listing and create separate entries for distinct courses. Each category needs a group, name, project, route and ordered resource IDs. Named roadmap stages each use two IDs. The homepage reads the featured IDs from this same object.

Check provider terms before updating prices. Free access covers the linked material. Licensed software, asset redistribution, certificates, hosted services and student eligibility are separate considerations. Check the source for current quotas and application windows. Cards with unresolved links carry a warning.

Both forms use the existing Formspree endpoint through `contact.js`. Submissions go to the configured recipient for manual review. To use a separate Formspree account, replace the form action in both pages and verify the destination with Formspree.

## Local checks

Install Python 3.10+ and run `python -m pip install websocket-client`, then `python test_site.py`. Windows Edge is the default. Set `BROWSER_BIN` to a Chromium executable on other systems. The test uses a temporary browser profile, blocks external HTTPS page requests and mocks form delivery. It checks IDs, tags, paths, counts, internal links, both viewport sizes, keyboard behavior, filters, persistence, form validation and fallback states.

## Migration notes

The old directory repeated Docker, freeCodeCamp, The Odin Project and roadmap.sh. Their tags now share one record per destination. The category pages also supplied courses and tools previously absent from Platforms. The GitHub Skills and GitHub Learn links converge on GitHub Learn. MDN, Git, Cisco, Epic and CS50 Games aliases use one destination apiece. Linux Journey and the broader LabEx Linux labs remain distinct.

Repeated recommendations such as Pro Git, OSTEP, Kotlin Koans, JavaScript.info, Excalidraw, Frontend Mentor, Hugging Face, the Missing Semester and Open Source Guides use shared records. The Open Source Guides link goes straight to the contribution guide. MIT Mathematics links to a specific course. Stanford CS229 is listed as university material. The retired CS50 Games course is identified as an archive. The Microsoft security search and Three.js manual link were replaced with the providers' accessible documentation hubs.

---

<p align="center">
&#x20; <b>Built with curiosity, collaboration, and a willingness to learn.</b>
&#x20; <br>
&#x20; A learning project that aims to make discovering technology resources a little easier.
</p>
