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

const seasonsSection = document.getElementById("seasons");
const seasonTabs = document.getElementById("season-tabs");
const episodesStatus = document.getElementById("episodes-status");
const episodesList = document.getElementById("episodes");

const seasonCache = {};   // remembers seasons we already loaded
let selectedSeason = null;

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
    if (data.details.type === "tv") buildSeasons(data.details);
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

// ---------- Seasons and episodes ----------
function buildSeasons(d) {
  if (!d.seasonList || d.seasonList.length === 0) return;

  seasonsSection.hidden = false;

  d.seasonList.forEach((season) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "season-tab";
    button.textContent = `Season ${season.number}`;
    button.dataset.season = season.number;
    button.addEventListener("click", () => selectSeason(d.id, season.number));
    seasonTabs.appendChild(button);
  });

  // Open the first season straight away
  selectSeason(d.id, d.seasonList[0].number);
}

async function selectSeason(showId, number) {
  selectedSeason = number;

  // Highlight the chosen button
  seasonTabs.querySelectorAll("button").forEach((button) => {
    const active = Number(button.dataset.season) === number;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active);
  });

  episodesList.innerHTML = "";
  episodesStatus.hidden = false;
  episodesStatus.textContent = "Loading episodes...";

  try {
    if (!seasonCache[number]) {
      const response = await fetch(`/api/season?id=${showId}&season=${number}`);
      const data = await response.json();
      if (!response.ok) {
        if (selectedSeason === number) {
          episodesStatus.textContent = data.error || "Could not load this season.";
        }
        return;
      }
      seasonCache[number] = data.season;
    }

    // If the person clicked another season meanwhile, do not draw this one
    if (selectedSeason !== number) return;

    episodesStatus.hidden = true;
    renderEpisodes(seasonCache[number].episodes);
  } catch (error) {
    if (selectedSeason === number) {
      episodesStatus.textContent = "Could not reach the server. Check your connection.";
    }
  }
}

function renderEpisodes(episodes) {
  episodesList.innerHTML = "";

  if (episodes.length === 0) {
    episodesStatus.hidden = false;
    episodesStatus.textContent = "No episodes listed for this season yet.";
    return;
  }

  episodes.forEach((episode) => {
    const item = document.createElement("li");
    item.className = "episode";

    const still = document.createElement("div");
    still.className = "episode-still";
    if (episode.still) {
      const img = document.createElement("img");
      img.src = episode.still;
      img.alt = "";
      img.loading = "lazy";
      still.appendChild(img);
    }

    const text = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = `${episode.number}. ${episode.name}`;

    const meta = document.createElement("p");
    meta.className = "episode-meta";
    meta.textContent = [formatDate(episode.airDate), episode.runtime ? `${episode.runtime} min` : ""]
      .filter(Boolean)
      .join("  ·  ");

    const overview = document.createElement("p");
    overview.className = "episode-overview";
    overview.textContent = episode.overview;

    text.append(title, meta, overview);
    item.append(still, text);
    episodesList.appendChild(item);
  });
}

function formatDate(isoDate) {
  if (!isoDate) return "";
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

loadDetails();