# Tech Resources Locator

Search [297 resources](platforms.html) across [33 categories](categories.html). Find tools, documentation, courses, practice sites, datasets and student offers.

## Finding resources

- Search from the homepage or browse featured resources and category shortcuts.
- Combine search terms with category, difficulty, price, format, language and certificate filters. Select **Project-based** under **More filters** for hands-on material.
- Open **Requirements and terms** to compare licensing, eligibility, prerequisites and certificate costs. **Visit Resource** opens the provider in a new tab.
- Share a search with a URL such as `platforms.html?query=python`. The directory stores no visit history.
- Use [Submit a resource](submit.html) to suggest an addition.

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
| JavaScript | Search, filters, cards and forms    |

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

No build step is required. Enable JavaScript to render the catalog.

## Maintaining the catalog

Edit the JSON object assigned to `window.catalog` in `resources.js`. This script works from disk without a JSON fetch. Keep IDs stable. Add categories to the same entry for cross-listing and create separate entries for distinct courses. Each category needs a group, name, description and page URL. Keep existing URLs stable. The homepage reads featured IDs from the same object.

Check provider terms before updating prices. Free access covers the linked material. Licensed software, asset redistribution, certificates, hosted services and student eligibility are separate considerations. Check the source for current quotas and application windows. Cards with unresolved links carry a warning.

Both forms use the existing Formspree endpoint through `contact.js`. Submissions go to the configured recipient for manual review. To use a separate Formspree account, replace the form action in both pages and verify the destination with Formspree.

## Local checks

Install Python 3.10+ and run `python -m pip install websocket-client`, then `python test_site.py`. Windows Edge is the default. Set `BROWSER_BIN` to a Chromium executable on other systems. The test uses a temporary browser profile, blocks external HTTPS page requests and mocks form delivery. It checks IDs, tags, category routes, counts, internal links, both viewport sizes, keyboard behavior, homepage search, combined filters, card details, form validation and fallback states.

## Migration notes

The old directory repeated Docker, freeCodeCamp, The Odin Project and roadmap.sh. Their tags now share one record per destination. The category pages also supplied courses and tools previously absent from Platforms. The GitHub Skills and GitHub Learn links converge on GitHub Learn. MDN, Git, Cisco, Epic and CS50 Games aliases use one destination apiece. Linux Journey and the broader LabEx Linux labs remain distinct.

Repeated recommendations such as Pro Git, OSTEP, Kotlin Koans, JavaScript.info, Excalidraw, Frontend Mentor, Hugging Face, the Missing Semester and Open Source Guides use shared records. The Open Source Guides link goes straight to the contribution guide. MIT Mathematics links to a specific course. Stanford CS229 is listed as university material. The retired CS50 Games course is identified as an archive. The Microsoft security search and Three.js manual link were replaced with the providers' accessible documentation hubs.

---

<p align="center">
&#x20; <b>Built with curiosity, collaboration, and a willingness to learn.</b>
&#x20; <br>
&#x20; A learning project that aims to make discovering technology resources a little easier.
</p>
