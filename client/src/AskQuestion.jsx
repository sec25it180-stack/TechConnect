import React, { useState } from "react";function
 AskQuestion({ onAddQuestion, user }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Java");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/questions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
  title,
  description,
  category,
  userId: user?.id
}),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to post question");
      }

      onAddQuestion({
        ...data.question,
        category,
      });

      alert("Question posted successfully!");

      setTitle("");
      setDescription("");
      setCategory("Java");

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px" }}>
      <h1>Ask a Question</h1>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Enter question title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <br /><br />

        <textarea
          placeholder="Describe your question..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <br /><br />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Java</option>
          <option>Python</option>
          <option>JavaScript</option>
          <option>React</option>
          <option>AI & ML</option>
        </select>

        <br /><br />

        <button type="submit" disabled={loading}>
          {loading ? "Posting..." : "Post Question"}
        </button>
      </form>
    </div>
  );
}

export default AskQuestion;