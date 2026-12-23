import React, { useState } from "react";

function Categories() {
  const [selected, setSelected] = useState("");

  const categories = [
    "Java",
    "Python",
    "JavaScript",
    "React",
    "HTML & CSS",
    "AI & ML",
    "SQL",
    "C / C++"
  ];

  return (
    <div className="categories-page">
      <h1>Programming Categories</h1>
      <p>Explore topics and improve your coding skills.</p>

      <div className="category-grid">
        {categories.map((category) => (
          <div
            className="category-card"
            key={category}
            onClick={() => setSelected(category)}
          >
            <h2>{category}</h2>
            <p>Explore {category} questions</p>
            <button>View Questions</button>
          </div>
        ))}
      </div>

      {selected && (
        <div className="selected-category">
          <h2>{selected}</h2>
          <p>
            You selected {selected}.
            Explore discussions related to this topic!
          </p>
          <button onClick={() => setSelected("")}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}

export default Categories;