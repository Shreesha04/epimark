// Read "?type=tv&id=1396" from the address bar
const params = new URLSearchParams(window.location.search);
const type = params.get("type");
const id = params.get("id");

// "Back" returns to the page you came from (your search results or the home
// screen). If you opened this page directly, it goes to the home page.
document.querySelector(".back").addEventListener("click", (event) => {
  const cameFromThisSite = document.referrer.startsWith(window.location.origin);
  if (cameFromThisSite && window.history.length > 1) {
    event.preventDefault();
    window.history.back();
  }
});

const statusLine = document.getElementById("detail-status");
const detail = document.getElementById("detail");

async function loadDetails() {
  if (!type || !id) {
    statusLine.textContent = "No show selected. Go back and pick one.";
    return;
  }

  try {
    const response = await fetch(
      `/api/details?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`
    );
    const data = await response.json();

    if (!response.ok) {
      statusLine.textContent = data.error || "Could not load this title.";
      return;
    }

    fillPage(data.details);
    statusLine.hidden = true;
    detail.hidden = false;
  } catch (error) {
    statusLine.textContent = "Could not reach the server. Check your connection.";
  }
}

function fillPage(d) {
  document.title = `${d.name} – Epimark`;

  document.getElementById("d-kind").textContent = d.type === "tv" ? "TV show" : "Movie";
  document.getElementById("d-title").textContent = d.name;
  document.getElementById("d-tagline").textContent = d.tagline;
  document.getElementById("d-year").textContent = d.year;
  document.getElementById("d-overview").textContent = d.overview;

  // Rating (hide the badge if TMDB has no rating yet)
  const rating = document.getElementById("d-rating");
  if (d.rating) {
    rating.textContent = `★ ${d.rating}`;
  } else {
    rating.hidden = true;
  }

  // Runtime
  document.getElementById("d-runtime").textContent = formatRuntime(d);

  // Poster and backdrop
  const poster = document.getElementById("d-poster");
  if (d.poster) {
    poster.src = d.poster;
    poster.alt = `Poster of ${d.name}`;
  } else {
    poster.hidden = true;
  }
  if (d.backdrop) {
    document.getElementById("d-backdrop").style.backgroundImage = `url("${d.backdrop}")`;
  }

  // Genre chips
  const genreList = document.getElementById("d-genres");
  d.genres.forEach((name) => {
    const chip = document.createElement("li");
    chip.textContent = name;
    genreList.appendChild(chip);
  });

  // Quick facts (only the ones that exist)
  const facts = [
    ["Seasons", d.seasons],
    ["Episodes", d.episodes],
    ["Status", d.status],
  ].filter(([, value]) => value);

  const factList = document.getElementById("d-facts");
  facts.forEach(([label, value]) => {
    const wrap = document.createElement("div");
    const term = document.createElement("dt");
    const desc = document.createElement("dd");
    term.textContent = label;
    desc.textContent = value;
    wrap.append(term, desc);
    factList.appendChild(wrap);
  });
}

function formatRuntime(d) {
  if (!d.runtime) return "";
  if (d.type === "tv") return `${d.runtime} min per episode`;
  const hours = Math.floor(d.runtime / 60);
  const minutes = d.runtime % 60;
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

loadDetails();