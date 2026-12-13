const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const grid = document.getElementById("results-grid");
const status = document.getElementById("status");

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const query = input.value.trim();
  if (!query) return;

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

// Builds one show card
function makeCard(show) {
  const card = document.createElement("article");
  card.className = "card";

  const poster = document.createElement("div");
  poster.className = "poster";

  if (show.poster) {
    const img = document.createElement("img");
    img.src = show.poster;
    img.alt = `Poster of ${show.name}`;
    img.loading = "lazy";
    poster.appendChild(img);
  }

  const title = document.createElement("h3");
  title.textContent = show.name;

  const year = document.createElement("p");
  year.textContent = show.year;

  card.append(poster, title, year);
  return card;
}
