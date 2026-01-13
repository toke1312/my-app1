import React from "react";
import { Link } from "react-router-dom";
import { addToWatchList } from "../utils/watchList.js";
import './MovieCard.css'

const MovieCard = ({ movie, isAuth, showDeleteButton = false, onDelete }) => {
  const { id, title, vote_average, poster_path, release_date, original_language } = movie;

  const handleWatchClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuth) {
      alert("You need to log in to add movies in watch list");
      return;
    }
    
    const added = addToWatchList(movie);
    if (added) {
      alert("Added to watch list");
      // Dispatch custom event to notify WatchList component
      window.dispatchEvent(new CustomEvent("watchListUpdated"));
    } else {
      alert("Movie already in watch list");
    }
  };

  const handleDeleteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDelete) {
      onDelete(id);
    }
  };

  return (
    <Link to={`/movie/${id}`}>
      

      <div className="movie-card" style={{ position: "relative" }}>
        {/* Delete Button - only shown in watchlist */}
        {showDeleteButton && (
          <button
            onClick={handleDeleteClick}
            className="delete-button"
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              backgroundColor: "rgba(220, 38, 38, 0.9)",
              color: "white",
              border: "none",
              borderRadius: "50%",
              width: "32px",
              height: "32px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "18px",
              fontWeight: "bold",
              zIndex: 10,
              transition: "all 0.2s ease",
              boxShadow: "0 2px 4px rgba(0,0,0,0.3)"
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "rgba(220, 38, 38, 1)";
              e.target.style.transform = "scale(1.1)";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "rgba(220, 38, 38, 0.9)";
              e.target.style.transform = "scale(1)";
            }}
            title="Remove from watch list"
          >
            ×
          </button>
        )}

        <img
          src={poster_path
            ? `https://image.tmdb.org/t/p/w500${poster_path}`
            : "/no-movie.png"}
          alt={title}
        />

        <div className="mt-4">
          <h3>{title}</h3>

          <div className="content">
            <div className="rating">
              <img src="star.svg" alt="Star Icon" />
              <p>{vote_average ? vote_average.toFixed(1) : "N/A"}</p>
            </div>

            <p className="lang">{original_language}</p>
            <p className="year">
              {release_date ? release_date.split("-")[0] : "N/A"} 
            </p>
            {!showDeleteButton && (
              <button className="watch_later_button" onClick={handleWatchClick}>
                <img src="watch.svg" className="watch_later_svg" alt="Add to watch list" style={{width: "16px", height: "16px"}} />
              </button>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
