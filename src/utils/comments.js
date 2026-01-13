// Comments utility functions using localStorage

// Helper function to ensure comment structure (for backward compatibility)
const ensureCommentStructure = (comment) => {
  return {
    ...comment,
    likes: comment.likes || [],
    replies: comment.replies || []
  };
};

// Recursively ensure all nested replies have proper structure
const ensureRepliesStructure = (replies) => {
  if (!replies || !Array.isArray(replies)) return [];
  return replies.map(reply => ({
    ...ensureCommentStructure(reply),
    replies: ensureRepliesStructure(reply.replies)
  }));
};

// Get all comments for a specific movie
export const getComments = (movieId) => {
  const comments = localStorage.getItem(`comments_${movieId}`);
  const parsedComments = comments ? JSON.parse(comments) : [];
  // Ensure all comments and nested replies have proper structure
  return parsedComments.map(comment => ({
    ...ensureCommentStructure(comment),
    replies: ensureRepliesStructure(comment.replies)
  }));
};

// Add a comment to a movie
export const addComment = (movieId, commentText, username, imageData = null) => {
  const comments = getComments(movieId);
  const newComment = {
    id: Date.now().toString(),
    text: commentText,
    username: username,
    timestamp: new Date().toISOString(),
    likes: [],
    replies: [],
    image: imageData, // base64 string or null
  };
  comments.push(newComment);
  localStorage.setItem(`comments_${movieId}`, JSON.stringify(comments));
  return newComment;
};

// Add a reply to a comment (can be nested - replying to a reply)
export const addReply = (movieId, parentCommentId, replyText, username, parentUsername = null, imageData = null) => {
  const comments = getComments(movieId);
  
  // Recursive function to find and update the comment
  const findAndAddReply = (commentList, targetId) => {
    for (let comment of commentList) {
      if (comment.id === targetId) {
        const newReply = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          text: replyText,
          username: username,
          parentUsername: parentUsername,
          timestamp: new Date().toISOString(),
          likes: [],
          replies: [],
          image: imageData, // base64 string or null
        };
        
        if (!comment.replies) {
          comment.replies = [];
        }
        comment.replies.push(newReply);
        return true;
      }
      
      // Recursively search in replies
      if (comment.replies && comment.replies.length > 0) {
        if (findAndAddReply(comment.replies, targetId)) {
          return true;
        }
      }
    }
    return false;
  };
  
  findAndAddReply(comments, parentCommentId);
  localStorage.setItem(`comments_${movieId}`, JSON.stringify(comments));
};

// Recursive function to delete a comment or reply
const findAndDelete = (commentList, targetId) => {
  for (let i = 0; i < commentList.length; i++) {
    if (commentList[i].id === targetId) {
      commentList.splice(i, 1);
      return true;
    }
    
    // Recursively search in replies
    if (commentList[i].replies && commentList[i].replies.length > 0) {
      if (findAndDelete(commentList[i].replies, targetId)) {
        return true;
      }
    }
  }
  return false;
};

// Delete a comment or reply
export const deleteComment = (movieId, commentId) => {
  const comments = getComments(movieId);
  findAndDelete(comments, commentId);
  localStorage.setItem(`comments_${movieId}`, JSON.stringify(comments));
};

// Recursive function to find a comment or reply
const findComment = (commentList, targetId) => {
  for (let comment of commentList) {
    if (comment.id === targetId) {
      return comment;
    }
    
    // Recursively search in replies
    if (comment.replies && comment.replies.length > 0) {
      const found = findComment(comment.replies, targetId);
      if (found) return found;
    }
  }
  return null;
};

// Toggle like on a comment or reply
export const toggleLike = (movieId, commentId, username) => {
  const comments = getComments(movieId);
  const comment = findComment(comments, commentId);
  
  if (!comment) return;
  
  // Initialize likes array if it doesn't exist
  if (!comment.likes) {
    comment.likes = [];
  }
  
  // Check if user already liked this comment
  const likeIndex = comment.likes.indexOf(username);
  
  if (likeIndex > -1) {
    // Unlike: remove username from likes array
    comment.likes.splice(likeIndex, 1);
  } else {
    // Like: add username to likes array
    comment.likes.push(username);
  }
  
  localStorage.setItem(`comments_${movieId}`, JSON.stringify(comments));
  return comment;
};

// Check if a user has liked a comment
export const hasUserLiked = (comment, username) => {
  return comment.likes && comment.likes.includes(username);
};

