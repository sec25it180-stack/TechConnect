
import React, { useEffect, useState } from "react";
import Comments from "./Comments";
import "./Discussions.css";
const API_URL = import.meta.env.VITE_API_URL;

function Discussions({ user }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("latest");
  const [votes, setVotes] = useState({});
  const [voting, setVoting] = useState({});

  useEffect(() => {
    fetch(`${API_URL}/api/questions`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load discussions");
        }
        return response.json();
      })
      .then(async (data) => {
        const loadedQuestions = data.questions || [];
        setQuestions(loadedQuestions);

        const voteResults = await Promise.all(
          loadedQuestions.map(async (question) => {
            try {
              const response = await fetch(
                `${API_URL}/api/questions/${question.id}/votes?userId=${user?.id || ""}`
              );

              if (!response.ok) {
                throw new Error("Failed to load votes");
              }

              const result = await response.json();

              return [
                question.id,
                {
                  totalVotes: result.totalVotes || 0,
                  voted: result.voted || false,
                },
              ];
            } catch (err) {
              console.error("Vote loading error:", err);
              return [
                question.id,
                { totalVotes: 0, voted: false },
              ];
            }
          })
        );

        setVotes(Object.fromEntries(voteResults));
      })
      .catch((error) => {
        console.error("Error loading questions:", error);
        setError("Unable to load discussions. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  const handleVote = async (questionId) => {
    if (!user?.id) {
      alert("Please log in to upvote a question.");
      return;
    }

    if (voting[questionId]) return;

    setVoting((previous) => ({
      ...previous,
      [questionId]: true,
    }));

    try {
      const response = await fetch(
        `${API_URL}/api/questions/${questionId}/vote`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId: user.id }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Voting failed");
      }

      setVotes((previous) => ({
        ...previous,
        [questionId]: {
          totalVotes: result.totalVotes,
          voted: result.voted,
        },
      }));
    } catch (error) {
      console.error("Voting error:", error);
      alert(error.message || "Unable to vote. Please try again.");
    } finally {
      setVoting((previous) => ({
        ...previous,
        [questionId]: false,
      }));
    }
  };

  const categories = [
    "All",
    ...new Set(
      questions.map((question) => question.category || "General")
    ),
  ];

  const filteredQuestions = questions.filter((question) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (question.title || "").toLowerCase().includes(searchText) ||
      (question.description || "").toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All" ||
      (question.category || "General") === category;

    return matchesSearch && matchesCategory;
  });

  const sortedQuestions = [...filteredQuestions].sort((a, b) => {
    if (sortBy === "votes") {
      return (
        (votes[b.id]?.totalVotes || 0) -
        (votes[a.id]?.totalVotes || 0)
      );
    }

    if (sortBy === "oldest") {
      return new Date(a.created_at) - new Date(b.created_at);
    }

    return new Date(b.created_at) - new Date(a.created_at);
  });

  if (selectedQuestion) {
    return (
      <div className="discussion-page">
        <button
          className="back-discussion-btn"
          onClick={() => setSelectedQuestion(null)}
        >
          ← Back to Discussions
        </button>

        <div className="selected-question-card">
          <span className="discussion-category">
            {selectedQuestion.category || "General"}
          </span>

          <h1>{selectedQuestion.title}</h1>
          <p>{selectedQuestion.description}</p>
        </div>

        <Comments
          questionId={selectedQuestion.id}
          user={user}
        />
      </div>
    );
  }

  return (
    <div className="discussion-page">

      <section className="discussion-hero">
        <div>
          <span className="discussion-tag">
            DEVELOPER COMMUNITY
          </span>

          <h1>Developer Discussions 💬</h1>

          <p>
            Ask questions, share knowledge and learn from
            developers around the world.
          </p>
        </div>

        <div className="discussion-hero-icon">🚀</div>
      </section>

      <section className="discussion-stats">
        <div className="discussion-stat-card">
          <span>💬</span>
          <div>
            <h3>{questions.length}</h3>
            <p>Total Discussions</p>
          </div>
        </div>

        <div className="discussion-stat-card">
          <span>📚</span>
          <div>
            <h3>{categories.length - 1}</h3>
            <p>Categories</p>
          </div>
        </div>

        <div className="discussion-stat-card">
          <span>🔎</span>
          <div>
            <h3>{sortedQuestions.length}</h3>
            <p>Matching Questions</p>
          </div>
        </div>
      </section>

      <div className="discussion-section-heading">
        <div>
          <h2>Explore Discussions</h2>
          <p>Find answers and participate in conversations.</p>
        </div>
      </div>

      <section className="discussion-filters">
        <div className="discussion-search">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search questions or topics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item === "All" ? "All Categories" : item}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort discussions"
        >
          <option value="latest">Latest First</option>
          <option value="oldest">Oldest First</option>
          <option value="votes">Most Upvoted</option>
        </select>
      </section>

      {loading ? (
        <div className="discussion-message">
          <span>⏳</span>
          <h3>Loading discussions...</h3>
        </div>
      ) : error ? (
        <div className="discussion-message error-message">
          <span>⚠️</span>
          <h3>{error}</h3>
        </div>
      ) : sortedQuestions.length === 0 ? (
        <div className="discussion-message">
          <span>🔍</span>
          <h3>No discussions found!</h3>
          <p>Try another search or category.</p>
        </div>
      ) : (
        <div className="discussion-list">
          {sortedQuestions.map((question) => {
            const questionVotes = votes[question.id] || {
              totalVotes: 0,
              voted: false,
            };

            return (
              <article
                className="discussion-card"
                key={question.id}
              >
                <div className="discussion-card-top">
                  <span className="discussion-category">
                    {question.category || "General"}
                  </span>

                  <span className="discussion-label">
                    Community Question
                  </span>
                </div>

                <h2>{question.title}</h2>

                <p className="discussion-card-description">
                  {question.description}
                </p>

                <div className="discussion-card-footer">
                  <span className="conversation-label">
                    💬 Join the conversation
                  </span>

                  <div className="discussion-actions">
                    <button
                      className={
                        questionVotes.voted
                          ? "upvote-btn voted"
                          : "upvote-btn"
                      }
                      onClick={() => handleVote(question.id)}
                      disabled={!!voting[question.id]}
                    >
                      {voting[question.id]
                        ? "Voting..."
                        : questionVotes.voted
                        ? "👍 Upvoted"
                        : "👍 Upvote"}
                      {" "}({questionVotes.totalVotes})
                    </button>

                    <button
                      className="view-discussion-btn"
                      onClick={() => setSelectedQuestion(question)}
                    >
                      View Discussion →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Discussions;
