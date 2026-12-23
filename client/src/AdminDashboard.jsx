import React, { useState } from "react";

function AdminDashboard() {
  const [users, setUsers] = useState([
    { id: 1, name: "Rahul", email: "rahul@gmail.com" },
    { id: 2, name: "Priya", email: "priya@gmail.com" },
    { id: 3, name: "Arun", email: "arun@gmail.com" }
  ]);

  const [questions, setQuestions] = useState([
    { id: 1, title: "What is React?" },
    { id: 2, title: "How does Python work?" },
    { id: 3, title: "What is JavaScript?" }
  ]);

  const deleteUser = (id) => {
    setUsers(users.filter(user => user.id !== id));
  };

  const deleteQuestion = (id) => {
    setQuestions(
      questions.filter(question => question.id !== id)
    );
  };

  return (
    <div style={{
      padding: "30px",
      fontFamily: "Arial",
      background: "#f3f4f6",
      minHeight: "100vh"
    }}>

      <h1>Admin Dashboard</h1>
      <p>Welcome to TechConnect Administration</p>

      <div style={{
        display: "flex",
        gap: "15px",
        flexWrap: "wrap"
      }}>

        <div style={card}>
          <h3>Total Users</h3>
          <h1>{users.length}</h1>
        </div>

        <div style={card}>
          <h3>Total Questions</h3>
          <h1>{questions.length}</h1>
        </div>

        <div style={card}>
          <h3>Platform</h3>
          <h1>Active</h1>
        </div>

      </div>

      <h2>User Management</h2>

      {users.map(user => (
        <div style={item} key={user.id}>
          <div>
            <strong>{user.name}</strong>
            <p>{user.email}</p>
          </div>

          <button
            onClick={() => deleteUser(user.id)}
          >
            Delete
          </button>
        </div>
      ))}

      <h2>Question Management</h2>

      {questions.map(question => (
        <div style={item} key={question.id}>
          <strong>{question.title}</strong>

          <button
            onClick={() => deleteQuestion(question.id)}
          >
            Delete
          </button>
        </div>
      ))}

    </div>
  );
}

const card = {
  background: "white",
  padding: "20px",
  borderRadius: "10px",
  flex: "1",
  minWidth: "150px"
};

const item = {
  background: "white",
  padding: "15px",
  marginBottom: "10px",
  borderRadius: "8px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

export default AdminDashboard;