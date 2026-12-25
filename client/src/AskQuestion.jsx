
import React, { useState } from "react";
import "./AskQuestion.css";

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

    if (!user?.id) {
      alert("Please login before posting a question.");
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
          title: title.trim(),
          description: description.trim(),
          category,
          userId: user.id,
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
    <div className="ask-question-page">

      <div className="ask-question-heading">
        <span className="ask-eyebrow">TECHCONNECT COMMUNITY</span>
        <h1>Ask a Question</h1>
        <p>
          Have a coding doubt? Share it with the developer community
          and get helpful answers.
        </p>
      </div>

      <div className="ask-question-card">

        <div className="ask-card-heading">
          <div className="ask-icon">💡</div>
          <div>
            <h2>Create a New Question</h2>
            <p>Provide details to help others understand your question.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="ask-form-group">
            <label>Question Title</label>
            <input
              type="text"
              placeholder="Example: How to connect React with Node.js?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={150}
              required
            />
            <small>Keep your title clear and specific.</small>
          </div>

          <div className="ask-form-group">
            <label>Question Description</label>
            <textarea
              placeholder="Explain your problem in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={7}
              maxLength={5000}
              required
            />
            <small>
              Include relevant details so the community can help.
            </small>
          </div>

          <div className="ask-form-group">
            <label>Select Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="Java">Java</option>
              <option value="Python">Python</option>
              <option value="JavaScript">JavaScript</option>
              <option value="React">React</option>
              <option value="AI & ML">AI & ML</option>
            </select>
          </div>

          <div className="ask-form-footer">
            <p>🚀 Share your knowledge. Grow together.</p>

            <button
              type="submit"
              disabled={loading}
              className="ask-submit-btn"
            >
              {loading ? "Posting..." : "🚀 Post Question"}
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}

export default AskQuestion;
