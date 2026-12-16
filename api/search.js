// This runs on Vercel's server, not in the browser.
// Visit /api/search?q=breaking+bad to test it.

module.exports = async (req, res) => {
  const query = req.query.q;

  if (!query) {
    return res.status(400).json({ error: "Add a search term, like ?q=lost" });
  }

  const key = process.env.TMDB_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "TMDB_API_KEY is not set on Vercel" });
  }

  try {
    const url =
      "https://api.themoviedb.org/3/search/tv" +
      `?api_key=${key}&query=${encodeURIComponent(query)}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: "TMDB rejected the request" });
    }

    // Keep only what our site needs
    const shows = data.results.map((show) => ({
      id: show.id,
      type: "tv",
      name: show.name,
      year: show.first_air_date ? show.first_air_date.slice(0, 4) : "",
      poster: show.poster_path
        ? `https://image.tmdb.org/t/p/w342${show.poster_path}`
        : null,
    }));

    res.status(200).json({ shows });
  } catch (err) {
    res.status(500).json({ error: "Something went wrong talking to TMDB" });
  }
};