const filters = document.querySelector(".directory-filters");
const search = filters.querySelector("input");
const category = filters.querySelector("#category");
const level = filters.querySelector("#level");
const resultCount = filters.querySelector('[role="status"]');

const groups = Array.from(document.querySelectorAll(".platform-category"), section => {
  const name = section.querySelector("h2").textContent.trim();
  category.add(new Option(name, name));
  const cards = Array.from(section.querySelectorAll(".directory-card"), card => {
    const range = card.querySelector(".directory-level").textContent.trim();
    const text = (name + " " + card.textContent).toLowerCase().replace(/\s+/g, " ");
    return { card, text, range };
  });
  return { section, name, cards };
});

function updateDirectory() {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  const skill = level.value.toUpperCase();
  let total = 0;
  for (const { section, name, cards } of groups) {
    const selected = !category.value || category.value === name;
    let matches = 0;
    for (const { card, text, range } of cards) {
      const suitable = !skill || range === "ALL LEVELS" ||
        range === "BEGINNER → ADVANCED" || range.includes(skill);
      card.hidden = !(selected && suitable && terms.every(term => text.includes(term)));
      if (!card.hidden) matches++;
    }
    section.hidden = matches === 0;
    total += matches;
  }
  resultCount.textContent = total
    ? total + (total === 1 ? " platform" : " platforms")
    : "No platforms found. Try another keyword or clear the filters.";
}

filters.addEventListener("input", updateDirectory);
filters.querySelector("button").addEventListener("click", () => {
  search.value = category.value = level.value = "";
  updateDirectory();
  search.focus();
});
updateDirectory();
filters.hidden = false;
