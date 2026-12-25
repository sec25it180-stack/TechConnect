import React, { useEffect, useState } from "react";
const API_URL = import.meta.env.VITE_API_URL;

function Comments({ questionId, user }) {
  console.log("Logged-in user:", user);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadComments = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/comments/${questionId}`
      );
      const data = await response.json();

      if (response.ok) {
        setComments(data.comments || []);
      }
    } catch (error) {
      console.error("Error loading comments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (questionId) loadComments();
  }, [questionId]);

  const saveComment = async () => {
    if (!newComment.trim()) {
      alert("Please write a comment!");
      return;
    }

    try {
      const url = editId
        ? `${API_URL}/api/comments/${editId}`
        : `${API_URL}/api/comments`

      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          editId
            ? { content: newComment }
            : {
    questionId,
    content: newComment,
    userId: user?.id
  }
        )
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Operation failed");
      }

      setNewComment("");
      setEditId(null);
      await loadComments();

      alert(editId ? "Comment updated!" : "Comment posted!");
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteComment = async (id) => {
    if (!window.confirm("Delete this comment?")) return;

    try {
      const response = await fetch(
        `${API_URL}/api/comments/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Delete failed");
      }

      await loadComments();
      alert("Comment deleted!");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>💬 Comments & Discussions</h2>

      <textarea
        value={newComment}
        onChange={(e) => setNewComment(e.target.value)}
        placeholder="Write your comment..."
        rows="4"
        style={{ width: "100%", padding: "12px" }}
      />

      <br /><br />

      <button onClick={saveComment}>
        {editId ? "Update Comment" : "Post Comment"}
      </button>

      {editId && (
        <button onClick={() => {
          setEditId(null);
          setNewComment("");
        }}>
          Cancel
        </button>
      )}

      <hr />

      <h3>All Comments ({comments.length})</h3>

      {loading ? (
        <p>Loading comments...</p>
      ) : comments.length === 0 ? (
        <p>No comments yet.</p>
      ) : (
        comments.map((comment) => (
          <div key={comment.id} style={{
            padding: "15px",
            marginBottom: "12px",
            background: "#f3f4f6",
            borderRadius: "8px"
          }}>
            <p><strong>{comment.user || "Anonymous"}</strong></p>
<p>{comment.content}</p>
<p style={{ fontSize: "12px", color: "gray" }}>
  Posted: {new Date(comment.created_at).toLocaleString()}
</p>

            <button onClick={() => {
              setNewComment(comment.content);
              setEditId(comment.id);
            }}>
              Edit
            </button>

            {" "}

            <button onClick={() => deleteComment(comment.id)}>
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default Comments;