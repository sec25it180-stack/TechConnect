
import React, { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

function AskQuestion({ onAddQuestion, user }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Java");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!API_URL) {
      alert("Backend URL is not configured!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          category,
          userId: user?.id,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to post question");
      }

      if (onAddQuestion) {
        onAddQuestion({
          ...data.question,
          category,
        });
      }

      alert("Question posted successfully!");

      setTitle("");
      setDescription("");
      setCategory("Java");

    } catch (error) {
      console.error("Question error:", error);
      alert(error.message || "Cannot connect to backend!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ask-question-page" style={{ padding: "30px" }}>
      <h1>Ask a Question</h1>

      <form onSubmit={handleSubmit}>

        <div style={{ marginBottom: "20px" }}>
          <label>Question Title</label>
          <br />
          <input
            type="text"
            placeholder="Enter question title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ width: "100%", padding: "12px" }}
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label>Question Description</label>
          <br />
          <textarea
            placeholder="Describe your question..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows="5"
            style={{ width: "100%", padding: "12px" }}
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label>Select Category</label>
          <br />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ padding: "12px", width: "100%" }}
          >
            <option value="Java">Java</option>
            <option value="Python">Python</option>
            <option value="JavaScript">JavaScript</option>
            <option value="React">React</option>
            <option value="AI & ML">AI & ML</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "12px 25px",
            background: "#6935dc",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Posting..." : "Post Question"}
        </button>

      </form>
    </div>
  );
}

export default AskQuestion;
