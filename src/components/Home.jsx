import React, { useState, useEffect } from "react";
import { useDebounce } from "react-use";
import Search from "../components/Search.jsx";
import MovieCard from "../components/MovieCard.jsx";

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`,
  },
};

const Home = ({ isAuth }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm]);

  const fetchMovies = async (query = "") => {
  setIsLoading(true);
  
  try {
    const endpoint = query
      ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
      : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

    const res = await fetch(endpoint, API_OPTIONS);
    const data = await res.json();

    setMovieList(data.results || []);
  } catch (error) {
    console.error("Failed to fetch movies:", error);
    setMovieList([]);
  } finally {
    setIsLoading(false);
  }
};


  useEffect(() => {
    fetchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  return (
    <main>
      
      <div className="pattern"></div>

      <div className="wrapper">
        <header>
          <img
            src="/hero2.png"
            alt="Hero Banner"
            style={{ width: "390px", height: "360px" }}
          />

          <h1>
            Find{" "}
            <span className="text-gradient">Movies</span> You'll Enjoy Without
            the Hassle
          </h1>

          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>

        <section className="all-movies">
          <h2 className="mt-[40px]">All Movies</h2>

          {isLoading ? (
            <p>loading...</p>
          ) : (
            <ul>
              {movieList.map((movie) => (
                <MovieCard key={movie.id} movie={movie} isAuth={isAuth} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default Home;
