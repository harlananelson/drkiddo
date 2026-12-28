(function () {
  const list = document.querySelector("[data-thread-list]");
  if (list) {
    const cards = [...list.querySelectorAll(".thread-card")];
    const empty = document.querySelector("[data-empty-filter]");
    const status = document.querySelector("[data-filter-status]");
    const state = { show: "all", tag: "all" };

    function applyFilters() {
      let visible = 0;
      for (const card of cards) {
        const shows = (card.dataset.shows || "").split(/\s+/).filter(Boolean);
        const tags = (card.dataset.tags || "").split(/\s+/).filter(Boolean);
        const showOk = state.show === "all" || shows.includes(state.show);
        const tagOk = state.tag === "all" || tags.includes(state.tag);
        const match = showOk && tagOk;
        card.hidden = !match;
        if (match) visible += 1;
      }
      if (empty) empty.hidden = visible !== 0;
      if (status) {
        status.textContent = visible + (visible === 1 ? " thread" : " threads");
      }
    }

    document.querySelectorAll("[data-filter-group]").forEach((group) => {
      group.addEventListener("click", (event) => {
        const button = event.target.closest("[data-filter-value]");
        if (!button) return;
        const key = group.dataset.filterGroup;
        state[key] = button.dataset.filterValue;
        group.querySelectorAll("[data-filter-value]").forEach((chip) => {
          chip.classList.toggle("is-active", chip === button);
        });
        applyFilters();
      });
    });
  }

  const expand = document.querySelector("[data-expand-log]");
  const collapse = document.querySelector("[data-collapse-log]");
  const entries = [...document.querySelectorAll(".entry")];
  if (expand) {
    expand.addEventListener("click", () => {
      entries.forEach((entry) => {
        entry.open = true;
      });
    });
  }
  if (collapse) {
    collapse.addEventListener("click", () => {
      entries.forEach((entry) => {
        entry.open = false;
      });
    });
  }
})();
