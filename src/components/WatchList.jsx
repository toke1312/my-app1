import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MovieCard from "./MovieCard.jsx";
import { getWatchList, removeFromWatchList } from "../utils/watchList.js";

const WatchList = ({ isAuth }) => {
  const navigate = useNavigate();
  const [watchList, setWatchList] = useState([]);

  useEffect(() => {
    if (!isAuth) {
      navigate("/login");
      return;
    }
    const movies = getWatchList();
    setWatchList(movies);
  }, [isAuth, navigate]);

  
  useEffect(() => {
    const handleWatchListUpdate = () => {
      const movies = getWatchList();
      setWatchList(movies);
    };

    
    window.addEventListener("watchListUpdated", handleWatchListUpdate);
    // Also listen for storage changes (for cross-tab updates)          
    window.addEventListener("storage", handleWatchListUpdate);

    return () => {
      window.removeEventListener("watchListUpdated", handleWatchListUpdate);
      window.removeEventListener("storage", handleWatchListUpdate);
    };
  }, []);

  // Handle removing a movie from watchlist
  const handleRemoveFromWatchList = (movieId) => {
    if (window.confirm("Are you sure you want to remove this movie from your watch list?")) {
      removeFromWatchList(movieId);
      // Update the watchlist state
      const updatedMovies = getWatchList();
      setWatchList(updatedMovies);
      // Dispatch event to notify other components
      window.dispatchEvent(new CustomEvent("watchListUpdated"));
    }
  };

  if (!isAuth) {
    return null;
  }

  return (
    <main>
      <div className="pattern"></div>
      <div className="wrapper">
        <header>
          <h1>
            My <span className="text-gradient">Watch List</span>
          </h1>
        </header>

        <section className="all-movies">
          <h2 className="mt-[40px]">Watch List Movies</h2>

          {watchList.length === 0 ? (
            <p>Your watch list is empty. Add movies to your watch list!</p>
          ) : (
            <ul>
              {watchList.map((movie) => (
                <MovieCard 
                  key={movie.id} 
                  movie={movie} 
                  isAuth={isAuth}
                  showDeleteButton={true}
                  onDelete={handleRemoveFromWatchList}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default WatchList;

