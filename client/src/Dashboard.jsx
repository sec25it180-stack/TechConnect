
import React, { useState } from "react";
import Profile from "./Profile";
import Categories from "./Categories";
import Discussions from "./Discussions";
import AskQuestion from "./AskQuestion";
import "./Dashboard.css";

function Dashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("home");

  const menuItems = [
    { id: "home", icon: "🏠", label: "Home" },
    { id: "ask", icon: "❓", label: "Ask Question" },
    { id: "discussions", icon: "💬", label: "Discussions" },
    { id: "categories", icon: "📚", label: "Categories" },
    { id: "profile", icon: "👤", label: "Profile" },
  ];

  const currentPage = menuItems.find(
    (item) => item.id === activePage
  );

  return (
    <div className="dashboard-layout">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">
          <span className="logo-box">TC</span>
          <h2>TechConnect</h2>
        </div>

        <p className="menu-title">MAIN MENU</p>

        <nav className="dashboard-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                activePage === item.id
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => setActivePage(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p>Learn • Share • Grow</p>

          <button
            type="button"
            className="logout-btn"
            onClick={onLogout}
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* Main Dashboard Content */}
      <div className="dashboard-content">

        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h2>
              {activePage === "home"
                ? "Dashboard"
                : currentPage?.label}
            </h2>
            <p>Welcome to your technology community</p>
          </div>

          <div className="header-user">
            <div className="user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <strong>{user?.name || "User"}</strong>
              <small>Community Member</small>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="dashboard-main">

          {/* Home Page */}
          {activePage === "home" && (
            <>
              <section className="welcome-banner">
                <div>
                  <span className="welcome-tag">
                    DEVELOPER COMMUNITY
                  </span>

                  <h1>
                    Hello, {user?.name || "Developer"}! 👋
                  </h1>

                  <p>
                    Share knowledge. Learn together. Grow together.
                  </p>

                  <button
                    type="button"
                    onClick={() => setActivePage("ask")}
                  >
                    + Ask a Question
                  </button>
                </div>

                <div className="welcome-emoji">💻</div>
              </section>

              {/* Technologies */}
              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Explore Technologies</h2>
                    <p>
                      Discover and learn different technologies.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="view-all-btn"
                    onClick={() => setActivePage("categories")}
                  >
                    View All →
                  </button>
                </div>

                <div className="technology-grid">
                  {[
                    {
                      icon: "☕",
                      name: "Java",
                      desc: "Object-oriented programming",
                    },
                    {
                      icon: "🐍",
                      name: "Python",
                      desc: "Programming and automation",
                    },
                    {
                      icon: "🌐",
                      name: "JavaScript",
                      desc: "Web development",
                    },
                    {
                      icon: "⚛️",
                      name: "React",
                      desc: "Frontend development",
                    },
                    {
                      icon: "🤖",
                      name: "AI & ML",
                      desc: "Artificial intelligence",
                    },
                  ].map((tech) => (
                    <div
                      className="technology-card"
                      key={tech.name}
                    >
                      <div className="tech-icon">{tech.icon}</div>
                      <h3>{tech.name}</h3>
                      <p>{tech.desc}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Discussions Banner */}
              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Community Discussions</h2>
                    <p>
                      Connect with developers and exchange ideas.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="view-all-btn"
                    onClick={() => setActivePage("discussions")}
                  >
                    Explore Discussions →
                  </button>
                </div>

                <div className="discussion-banner">
                  <span>💬</span>

                  <div>
                    <h3>Have a technical question?</h3>
                    <p>
                      Ask the community and learn from other developers.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActivePage("ask")}
                  >
                    Ask Now
                  </button>
                </div>
              </section>
            </>
          )}

          {/* Ask Question Page */}
          {activePage === "ask" && (
            <AskQuestion
              user={user}
              onAddQuestion={() => setActivePage("home")}
            />
          )}

          {/* Discussions Page */}
          {activePage === "discussions" && (
            <Discussions user={user} />
          )}

          {/* Categories Page */}
          {activePage === "categories" && (
            <Categories />
          )}

          {/* Profile Page */}
          {activePage === "profile" && (
            <Profile user={user} />
          )}

        </main>

        {/* Footer */}
        <footer className="dashboard-footer">
          © 2026 TechConnect. Connect. Share. Grow Together.
        </footer>

      </div>
    </div>
  );
}

export default Dashboard;
