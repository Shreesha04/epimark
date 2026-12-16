// Runs on Vercel's server. Visit /api/trending to test it.
// Returns this week's trending TV shows and movies from TMDB.

module.exports = async (req, res) => {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "TMDB_API_KEY is not set on Vercel" });
  }

  const base = "https://api.themoviedb.org/3/trending";

  try {
    const [tvResponse, movieResponse] = await Promise.all([
      fetch(`${base}/tv/week?api_key=${key}`),
      fetch(`${base}/movie/week?api_key=${key}`),
    ]);

    if (!tvResponse.ok || !movieResponse.ok) {
      return res.status(502).json({ error: "TMDB rejected the request" });
    }

    const tvData = await tvResponse.json();
    const movieData = await movieResponse.json();

    const poster = (path) =>
      path ? `https://image.tmdb.org/t/p/w342${path}` : null;

    const shows = tvData.results.slice(0, 12).map((item) => ({
      id: item.id,
      type: "tv",
      name: item.name,
      year: item.first_air_date ? item.first_air_date.slice(0, 4) : "",
      poster: poster(item.poster_path),
    }));

    const movies = movieData.results.slice(0, 12).map((item) => ({
      id: item.id,
      type: "movie",
      name: item.title,
      year: item.release_date ? item.release_date.slice(0, 4) : "",
      poster: poster(item.poster_path),
    }));

    // Trending changes slowly, so let Vercel reuse the answer for an hour
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
    res.status(200).json({ shows, movies });
  } catch (err) {
    res.status(500).json({ error: "Something went wrong talking to TMDB" });
  }
};