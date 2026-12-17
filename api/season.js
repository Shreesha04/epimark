// Runs on Vercel's server.
// Test it at /api/season?id=1396&season=1   (Breaking Bad, season 1)

module.exports = async (req, res) => {
  const { id, season } = req.query;

  // Only accept numbers, so nobody can sneak odd text into the TMDB address
  if (!id || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: "id must be a number" });
  }
  if (!season || !/^\d+$/.test(season)) {
    return res.status(400).json({ error: "season must be a number" });
  }

  const key = process.env.TMDB_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "TMDB_API_KEY is not set on Vercel" });
  }

  try {
    const url = `https://api.themoviedb.org/3/tv/${id}/season/${season}?api_key=${key}`;
    const response = await fetch(url);

    if (response.status === 404) {
      return res.status(404).json({ error: "That season was not found" });
    }
    if (!response.ok) {
      return res.status(502).json({ error: "TMDB rejected the request" });
    }

    const s = await response.json();

    // Keep only what our page needs
    const result = {
      number: s.season_number,
      name: s.name,
      episodes: (s.episodes || []).map((e) => ({
        number: e.episode_number,
        name: e.name,
        airDate: e.air_date || "",
        runtime: e.runtime || null,
        overview: e.overview || "",
        still: e.still_path ? `https://image.tmdb.org/t/p/w300${e.still_path}` : null,
      })),
    };

    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
    res.status(200).json({ season: result });
  } catch (err) {
    res.status(500).json({ error: "Something went wrong talking to TMDB" });
  }
};