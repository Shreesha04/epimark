# Epimark

Intro
Built as a hobby project while learning web development.

A simple website for finding TV shows and movies and, soon, keeping track of the episodes you have watched. It is a hobby project inspired by TV Time, built slowly in small steps.

**Live site:** https://epimark.vercel.app

![Epimark home screen](screenshot.png)

## What it does so far

- Search for any TV show and see real posters
- Home screen with this week's trending shows and movies

## Coming next

- [ ] Show details page (overview, rating)
- [ ] Seasons and episodes
- [ ] Sign up and log in
- [ ] Follow shows and mark episodes as watched
- [ ] "Continue watching" row and a watchlist on the home screen
- [ ] Upcoming episodes calendar and watch stats

## Built with

- **HTML, CSS and JavaScript** for the website
- **Vercel serverless functions** (Node.js) to talk to TMDB without exposing the API key
- **[TMDB API](https://www.themoviedb.org/)** for show and movie data
- **GitHub** for the code and **Vercel** for hosting

## How it works

```
Browser  ->  /api/search or /api/trending (Vercel function)  ->  TMDB
```

The website never sees the TMDB API key. It asks a small server function, which adds the key and returns a simplified list of results.

## Project structure

```
epimark/
├── index.html        the page
├── style.css         the looks
├── script.js         search and home screen logic
└── api/
    ├── search.js     searches TMDB for shows
    └── trending.js   fetches trending shows and movies
```

## Running your own copy

1. Get a free API key from [TMDB](https://www.themoviedb.org/settings/api).
2. Fork this repo and import it into [Vercel](https://vercel.com).
3. In the Vercel project settings, add an environment variable named `TMDB_API_KEY` with your key.
4. Deploy.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.
