import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getComments, addComment, addReply, deleteComment, toggleLike, hasUserLiked } from "../utils/comments.js";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`,
  },
};

const MoviePage = ({ isAuth }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [trailerKey, setTrailerKey] = useState(null);
  const [showFullMovie, setShowFullMovie] = useState(false);
  const [movieSource, setMovieSource] = useState(null);
  const [imdbId, setImdbId] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentImage, setCommentImage] = useState(null);
  const [commentImagePreview, setCommentImagePreview] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null); // { commentId, parentUsername }
  const [replyText, setReplyText] = useState("");
  const [replyImage, setReplyImage] = useState(null);
  const [replyImagePreview, setReplyImagePreview] = useState(null);

  const goBack = () => navigate(-1);

  // Load comments for this movie
  useEffect(() => {
    const loadComments = () => {
      const movieComments = getComments(id);
      setComments(movieComments);
    };
    
    loadComments();
    
    // Listen for comment updates (cross-tab support)
    const handleCommentsUpdate = () => {
      loadComments();
    };
    
    window.addEventListener("commentsUpdated", handleCommentsUpdate);
    window.addEventListener("storage", handleCommentsUpdate);
    
    return () => {
      window.removeEventListener("commentsUpdated", handleCommentsUpdate);
      window.removeEventListener("storage", handleCommentsUpdate);
    };
  }, [id]);

  // Handle adding a new comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() && !commentImage) return;

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
      alert("You need to log in to add comments");
      return;
    }

    addComment(id, commentText.trim(), currentUser.username, commentImage);
    setCommentText("");
    setCommentImage(null);
    setCommentImagePreview(null);
    // Reset file input
    const fileInput = document.getElementById('comment-image-input');
    if (fileInput) fileInput.value = '';
    
    // Reload comments
    const updatedComments = getComments(id);
    setComments(updatedComments);
    
    // Dispatch event to notify other components if needed
    window.dispatchEvent(new CustomEvent("commentsUpdated"));
  };

  // Handle deleting a comment
  const handleDeleteComment = (commentId) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      deleteComment(id, commentId);
      const updatedComments = getComments(id);
      setComments(updatedComments);
      window.dispatchEvent(new CustomEvent("commentsUpdated"));
    }
  };

  // Handle liking/unliking a comment
  const handleToggleLike = (commentId) => {
    if (!isAuth) {
      alert("You need to log in to like comments");
      return;
    }

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
      alert("You need to log in to like comments");
      return;
    }

    toggleLike(id, commentId, currentUser.username);
    const updatedComments = getComments(id);
    setComments(updatedComments);
    window.dispatchEvent(new CustomEvent("commentsUpdated"));
  };

  // Handle adding a reply
  const handleAddReply = (e, parentCommentId, parentUsername) => {
    e.preventDefault();
    if (!replyText.trim() && !replyImage) return;

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
      alert("You need to log in to reply to comments");
      return;
    }

    addReply(id, parentCommentId, replyText.trim(), currentUser.username, parentUsername, replyImage);
    setReplyText("");
    setReplyImage(null);
    setReplyImagePreview(null);
    setReplyingTo(null);
    
    // Reset file input
    const fileInput = document.getElementById(`reply-image-input-${parentCommentId}`);
    if (fileInput) fileInput.value = '';
    
    // Reload comments
    const updatedComments = getComments(id);
    setComments(updatedComments);
    window.dispatchEvent(new CustomEvent("commentsUpdated"));
  };

  // Cancel reply
  const handleCancelReply = () => {
    setReplyingTo(null);
    setReplyText("");
    setReplyImage(null);
    setReplyImagePreview(null);
  };

  useEffect(() => {
    const fetchMovie = async () => {
      const res = await fetch(`https://api.themoviedb.org/3/movie/${id}`, API_OPTIONS);
      const data = await res.json();
      setMovie(data);
    };

    const fetchTrailer = async () => {
      const res = await fetch(`https://api.themoviedb.org/3/movie/${id}/videos`, API_OPTIONS);
      const data = await res.json();

      const trailer = data.results?.find(
        (v) => v.type === "Trailer" && v.site === "YouTube"
      );

      if (trailer) setTrailerKey(trailer.key);
    };

    const fetchExternalIds = async () => {
      try {
        const res = await fetch(`https://api.themoviedb.org/3/movie/${id}/external_ids`, API_OPTIONS);
        const data = await res.json();
        if (data.imdb_id) {
          setImdbId(data.imdb_id);
        }
      } catch (error) {
        console.error("Error fetching external IDs:", error);
      }
    };

    fetchMovie();
    fetchTrailer();
    fetchExternalIds();
  }, [id]);

  // Fetch movie source after movie is loaded
  useEffect(() => {
    if (movie && id) {
      // Try to use IMDB ID first (more accurate), fallback to TMDB ID
      if (imdbId) {
        // Use IMDB ID for better matching - vidsrc supports IMDB IDs
        // Keep the 'tt' prefix as vidsrc expects it
        const imdbIdFormatted = imdbId.startsWith('tt') ? imdbId : `tt${imdbId}`;
        // Try IMDB ID first (more reliable for matching exact movies)
        setMovieSource(`https://vidsrc.me/embed/movie/${imdbIdFormatted}`);
      } else {
        // Fallback to TMDB ID if IMDB ID is not available
        setMovieSource(`https://vidsrc.me/embed/movie/${id}`);
      }
    } else {
      setMovieSource(null);
    }
  }, [movie, id, imdbId]);

  if (!movie)
    return (
      <div className="flex justify-center items-center h-screen text-white text-xl">
        Loading...
      </div>
    );

  // Recursive component to render comments with replies
  const CommentItem = ({
    comment,
    movieId,
    isAuth,
    replyingTo,
    setReplyingTo,
    replyText,
    setReplyText,
    handleAddReply,
    handleCancelReply,
    handleDeleteComment,
    handleToggleLike,
    depth = 0,
  }) => {
    const commentDate = new Date(comment.timestamp);
    const formattedDate = commentDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const isOwnComment = currentUser && comment.username === currentUser.username;
    const liked = currentUser && hasUserLiked(comment, currentUser.username);
    const likeCount = comment.likes ? comment.likes.length : 0;
    const isReplying = replyingTo === comment.id;
    const replies = comment.replies || [];

    return (
      <div className={`${depth > 0 ? "ml-6 mt-3" : ""}`}>
        <div
          className={`bg-gray-700 p-4 rounded-lg border border-gray-600 ${depth > 0 ? "border-l-4 border-l-blue-500" : ""}`}
        >
          {/* Show parent username if this is a reply */}
          {comment.parentUsername && (
            <div className="mb-2 text-sm text-gray-400">
              Replying to <span className="text-blue-400">@{comment.parentUsername}</span>
            </div>
          )}

          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-blue-400">{comment.username}</span>
              {isOwnComment && (
                <span className="text-xs text-gray-400 bg-gray-600 px-2 py-1 rounded">You</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">{formattedDate}</span>
              {isOwnComment && (
                <button
                  onClick={() => handleDeleteComment(comment.id)}
                  className="text-red-400 hover:text-red-300 text-sm px-2 py-1 rounded hover:bg-red-900 hover:bg-opacity-30 transition-colors"
                  title="Delete comment"
                >
                  🗑️ Delete
                </button>
              )}
            </div>
          </div>
          {comment.text && <p className="text-gray-200 mb-3">{comment.text}</p>}
          
          {/* Display Image if present */}
          {comment.image && (
            <div className="mb-3">
              <img
                src={comment.image}
                alt="Comment attachment"
                className="max-w-full max-h-96 rounded-lg border border-gray-500 cursor-pointer"
                onClick={() => window.open(comment.image, '_blank')}
                title="Click to view full size"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {/* Like Button */}
            <button
              onClick={() => handleToggleLike(comment.id)}
              disabled={!isAuth}
              className={`flex items-center gap-1 px-3 py-1 rounded transition-colors ${
                liked
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "bg-gray-600 hover:bg-gray-500 text-gray-200"
              } ${!isAuth ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              title={isAuth ? (liked ? "Unlike" : "Like") : "Log in to like"}
            >
              <span>{liked ? "❤️" : "🤍"}</span>
              <span className="text-sm">{likeCount > 0 ? likeCount : ""}</span>
            </button>

            {/* Reply Button */}
            {isAuth && (
              <button
                onClick={() => setReplyingTo(isReplying ? null : comment.id)}
                className="px-3 py-1 bg-gray-600 hover:bg-gray-500 text-gray-200 rounded transition-colors text-sm"
              >
                {isReplying ? "Cancel" : "💬 Reply"}
              </button>
            )}
          </div>

          {/* Reply Form */}
          {isReplying && isAuth && (
            <form
              onSubmit={(e) => handleAddReply(e, comment.id, comment.username)}
              className="mt-3 pt-3 border-t border-gray-600"
            >
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${comment.username}...`}
                className="w-full p-3 bg-gray-600 text-white rounded-lg border border-gray-500 focus:outline-none focus:border-blue-500 resize-none"
                rows="3"
              />

              <div className="flex gap-2 mt-2">
                <button
                  type="submit"
                  disabled={!replyText.trim() && !replyImage}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Post Reply
                </button>
                <button
                  type="button"
                  onClick={handleCancelReply}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Replies Count */}
          {replies.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-600">
              <p className="text-sm text-gray-400 mb-2">
                {replies.length} {replies.length === 1 ? "reply" : "replies"}
              </p>
            </div>
          )}
        </div>

        {/* Render nested replies */}
        {replies.length > 0 && (
          <div className="mt-2 space-y-3">
            {replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                movieId={movieId}
                isAuth={isAuth}
                replyingTo={replyingTo}
                setReplyingTo={setReplyingTo}
                replyText={replyText}
                setReplyText={setReplyText}
                handleAddReply={handleAddReply}
                handleCancelReply={handleCancelReply}
                handleDeleteComment={handleDeleteComment}
                handleToggleLike={handleToggleLike}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="movie-page min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white p-4">
      
      <button
        onClick={goBack}
        className="mb-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg shadow-md transition-colors"
      >
        ⬅ Back to Movies
      </button>

      
      <h1 className="text-4xl font-bold mb-2">{movie.title}</h1>

     
      {isAuth ? (
        <p className="bg-gray-900 bg-opacity-50 p-4 rounded-lg mb-4 shadow-md">
          {movie.overview}
        </p>
      ) : (
        <p className="text-gray-400 mb-4">
          Sign in to see the movie details 🎬
        </p>
      )}

      {/* Video Player Section */}
      <div className="mb-6">
        {/* Toggle Buttons */}
        <div className="flex gap-3 mb-4">
          <button
            onClick={() => setShowFullMovie(false)}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              !showFullMovie
                ? "bg-blue-600 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            🎬 Trailer
          </button>
          <button
            onClick={() => setShowFullMovie(true)}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              showFullMovie
                ? "bg-blue-600 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            🎥 Full Movie
          </button>
        </div>

        {/* Video Player */}
        {isAuth ? (
          <div className="relative w-full h-0 pb-[56.25%] mb-4 shadow-lg rounded-lg overflow-hidden bg-black">
            {!showFullMovie ? (
              // Trailer Player
              trailerKey ? (
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${trailerKey}`}
                  title="Movie Trailer"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-gray-400">
                  <p>Trailer not available</p>
                </div>
              )
            ) : (
              // Full Movie Player
              movieSource && movie ? (
                <iframe
                  key={`movie-${id}-${movie.id}`}
                  className="absolute top-0 left-0 w-full h-full"
                  src={movieSource}
                  title={`${movie.title} - Full Movie`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  frameBorder="0"
                  scrolling="no"
                />
              ) : (
                <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center text-gray-400 p-4">
                  <p className="text-lg mb-2">Loading movie player...</p>
                  <p className="text-sm text-center">
                    If the movie doesn't load, please check back later or use the streaming options below.
                  </p>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="relative w-full h-0 pb-[56.25%] mb-4 shadow-lg rounded-lg overflow-hidden bg-gray-900 flex items-center justify-center">
            <p className="text-gray-400 text-center p-4">
              Sign in to watch the movie 🎬
            </p>
          </div>
        )}
      </div>

      {/* Comments Section */}
      <div className="mt-8 bg-gray-800 bg-opacity-50 p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Comments</h2>
        
        {/* Comment Form - Only show if logged in */}
        {isAuth ? (
          <form onSubmit={handleAddComment} className="mb-6">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write your comment..."
              className="w-full p-3 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 resize-none"
              rows="4"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="mt-3 px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Post Comment
            </button>
          </form>
        ) : (
          <p className="text-gray-400 mb-4">
            <a href="/login" className="text-blue-400 hover:underline">Log in</a> to add comments
          </p>
        )}

        {/* Comments List */}
        <div className="space-y-4">
          {comments.length === 0 ? (
            <p className="text-gray-400">No comments yet. Be the first to comment!</p>
          ) : (
            comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                movieId={id}
                isAuth={isAuth}
                replyingTo={replyingTo}
                setReplyingTo={setReplyingTo}
                replyText={replyText}
                setReplyText={setReplyText}
                handleAddReply={handleAddReply}
                handleCancelReply={handleCancelReply}
                handleDeleteComment={handleDeleteComment}
                handleToggleLike={handleToggleLike}
                depth={0}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MoviePage;
