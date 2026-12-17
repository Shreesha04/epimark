// Runs on Vercel's server.
// Test it at /api/details?type=tv&id=1396   (a TV show)
//             /api/details?type=movie&id=550 (a movie)

module.exports = async (req, res) => {
  const { id, type } = req.query;

  // Only accept what we expect, so nobody can sneak odd text into the TMDB address
  if (type !== "tv" && type !== "movie") {
    return res.status(400).json({ error: "type must be tv or movie" });
  }
  if (!id || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: "id must be a number" });
  }

  const key = process.env.TMDB_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "TMDB_API_KEY is not set on Vercel" });
  }

  try {
    const url = `https://api.themoviedb.org/3/${type}/${id}?api_key=${key}`;
    const response = await fetch(url);

    if (response.status === 404) {
      return res.status(404).json({ error: "Nothing found with that id" });
    }
    if (!response.ok) {
      return res.status(502).json({ error: "TMDB rejected the request" });
    }

    const d = await response.json();
    const date = d.first_air_date || d.release_date || "";

    // Keep only what our page needs
    const details = {
      id: d.id,
      type,
      name: d.name || d.title,
      tagline: d.tagline || "",
      overview: d.overview || "No description available yet.",
      year: date.slice(0, 4),
      rating: d.vote_average ? Math.round(d.vote_average * 10) / 10 : null,
      votes: d.vote_count || 0,
      genres: (d.genres || []).map((g) => g.name),
      status: d.status || "",
      runtime: type === "movie" ? d.runtime || null : (d.episode_run_time || [])[0] || null,
      seasons: type === "tv" ? d.number_of_seasons : null,
      episodes: type === "tv" ? d.number_of_episodes : null,
      // Season 0 is "Specials" on TMDB, so we skip it for now
      seasonList:
        type === "tv"
          ? (d.seasons || [])
              .filter((s) => s.season_number > 0)
              .map((s) => ({
                number: s.season_number,
                name: s.name,
                episodes: s.episode_count,
                airDate: s.air_date || "",
              }))
          : [],
      poster: d.poster_path ? `https://image.tmdb.org/t/p/w500${d.poster_path}` : null,
      backdrop: d.backdrop_path ? `https://image.tmdb.org/t/p/w1280${d.backdrop_path}` : null,
    };

    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
    res.status(200).json({ details });
  } catch (err) {
    res.status(500).json({ error: "Something went wrong talking to TMDB" });
  }
};