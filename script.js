const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const grid = document.getElementById("results-grid");
const status = document.getElementById("status");
const resultsSection = document.getElementById("results-section");
const home = document.getElementById("home");
const homeStatus = document.getElementById("home-status");

// ---------- Search ----------
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const query = input.value.trim();
  if (!query) return;

  showResults();
  grid.innerHTML = "";
  status.textContent = "Searching...";

  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    const data = await response.json();

    if (!response.ok) {
      status.textContent = data.error || "Something went wrong. Try again.";
      return;
    }

    if (data.shows.length === 0) {
      status.textContent = `No shows found for "${query}". Try a different spelling.`;
      return;
    }

    status.textContent = `Results for "${query}"`;
    data.shows.forEach((show) => grid.appendChild(makeCard(show)));
  } catch (error) {
    status.textContent = "Could not reach the server. Check your connection.";
  }
});

// Clearing the search box brings the home suggestions back
input.addEventListener("input", () => {
  if (input.value.trim() === "") showHome();
});

function showResults() {
  home.hidden = true;
  resultsSection.hidden = false;
}

function showHome() {
  resultsSection.hidden = true;
  home.hidden = false;
}

// ---------- Home suggestions ----------
async function loadTrending() {
  try {
    const response = await fetch("/api/trending");
    const data = await response.json();

    if (!response.ok) {
      homeStatus.textContent = "Could not load suggestions right now.";
      return;
    }

    const showsRow = document.getElementById("trending-shows");
    const moviesRow = document.getElementById("trending-movies");
    data.shows.forEach((show) => showsRow.appendChild(makeCard(show)));
    data.movies.forEach((movie) => moviesRow.appendChild(makeCard(movie)));
    homeStatus.hidden = true;
  } catch (error) {
    homeStatus.textContent = "Could not load suggestions. Check your connection.";
  }
}

loadTrending();

// ---------- Card ----------
function makeCard(item) {
  const card = document.createElement("a");
  card.className = "card";
  card.href = `/show.html?type=${item.type}&id=${item.id}`;

  const poster = document.createElement("div");
  poster.className = "poster";

  if (item.poster) {
    const img = document.createElement("img");
    img.src = item.poster;
    img.alt = `Poster of ${item.name}`;
    img.loading = "lazy";
    poster.appendChild(img);
  }

  const title = document.createElement("h3");
  title.textContent = item.name;

  const year = document.createElement("p");
  year.textContent = item.year;

  card.append(poster, title, year);
  return card;
}