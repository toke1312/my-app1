// Watch list utility functions using localStorage
// Each user has their own watchlist stored separately

// Get the current user's username
const getCurrentUsername = () => {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) return null;
  try {
    const user = JSON.parse(currentUser);
    return user.username;
  } catch {
    return null;
  }
};

// Get the watchlist key for the current user
const getWatchListKey = () => {
  const username = getCurrentUsername();
  if (!username) {
    // Fallback to a default key if no user is logged in (shouldn't happen in practice)
    return "watchList_guest";
  }
  return `watchList_${username}`;
};

export const getWatchList = () => {
  const key = getWatchListKey();
  const watchList = localStorage.getItem(key);
  return watchList ? JSON.parse(watchList) : [];
};

export const addToWatchList = (movie) => {
  const username = getCurrentUsername();
  if (!username) {
    console.error("No user logged in");
    return false;
  }

  const watchList = getWatchList();
  // Check if movie already exists in watch list
  const exists = watchList.some((m) => m.id === movie.id);
  if (!exists) {
    watchList.push(movie);
    const key = getWatchListKey();
    localStorage.setItem(key, JSON.stringify(watchList));
    return true;
  }
  return false;
};

export const removeFromWatchList = (movieId) => {
  const username = getCurrentUsername();
  if (!username) {
    console.error("No user logged in");
    return;
  }

  const watchList = getWatchList();
  const updatedList = watchList.filter((m) => m.id !== movieId);
  const key = getWatchListKey();
  localStorage.setItem(key, JSON.stringify(updatedList));
};

export const isInWatchList = (movieId) => {
  const watchList = getWatchList();
  return watchList.some((m) => m.id === movieId);
};

