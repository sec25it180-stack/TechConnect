
import React, { useState, useEffect } from "react";
import "./Profile.css";

const API_URL = import.meta.env.VITE_API_URL;

function Profile({ user }) {
  const [name, setName] = useState(user?.name || "Student");
  const [email, setEmail] = useState(user?.email || "");
  const [bio, setBio] = useState("Passionate Developer");
  const [skills, setSkills] = useState("Java, Python, React");
  const [editing, setEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [totalQuestions, setTotalQuestions] = useState(0);
  const [totalComments, setTotalComments] = useState(0);
  const [avatar, setAvatar] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user?.id) return;

    fetch(`${API_URL}/api/profile/${user.id}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          setName(data.profile.name);
          setEmail(data.profile.email);
          setTotalQuestions(data.profile.totalQuestions);
          setTotalComments(data.profile.totalComments);
          setAvatar(data.profile.avatar_url || "");
          setBio(data.profile.bio || "");
          setSkills(data.profile.skills || "");
        }
      })
      .catch((error) => console.error("Profile error:", error));
  }, [user?.id]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/profile/upload/${user.id}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Upload failed");
      }

      setAvatar(data.avatar_url);
      alert("Profile picture uploaded successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveProfile = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/profile/${user.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            bio,
            skills,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update profile");
      }

      alert("Profile updated successfully!");
      setEditing(false);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("New passwords do not match.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/change-password/${user.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Password change failed");
      }

      alert("Password changed successfully!");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);
    } catch (error) {
      alert(error.message);
    }
  };

  const skillList = skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  return (
    <div className="profile-page">

      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">YOUR ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and developer activity.</p>
        </div>
      </div>

      <section className="profile-hero">

        <div className="profile-photo-section">
          {avatar ? (
            <img
              src={avatar}
              alt="Profile"
              className="profile-avatar"
            />
          ) : (
            <div className="profile-avatar profile-placeholder">
              {name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          )}

          <label className="upload-photo-btn">
            {uploading ? "Uploading..." : "📷 Change Photo"}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              hidden
            />
          </label>
        </div>

        <div className="profile-hero-info">
          <span className="member-badge">✦ COMMUNITY MEMBER</span>
          <h2>{name}</h2>
          <p>{email}</p>
          <p className="profile-bio">
            {bio || "Add a short introduction about yourself."}
          </p>
        </div>

        <button
          className="profile-edit-btn"
          onClick={() => setEditing(!editing)}
        >
          {editing ? "Close Editor" : "✏️ Edit Profile"}
        </button>

      </section>

      <section className="profile-stats">

        <div className="profile-stat-card">
          <div className="stat-icon">❓</div>
          <div>
            <h3>{totalQuestions}</h3>
            <p>Questions Posted</p>
          </div>
        </div>

        <div className="profile-stat-card">
          <div className="stat-icon">💬</div>
          <div>
            <h3>{totalComments}</h3>
            <p>Comments Posted</p>
          </div>
        </div>

        <div className="profile-stat-card">
          <div className="stat-icon">🚀</div>
          <div>
            <h3>{skillList.length}</h3>
            <p>Skills Listed</p>
          </div>
        </div>

      </section>

      {editing && (
        <section className="profile-panel">
          <h2>Edit Personal Information</h2>
          <p className="panel-description">
            Update your developer profile details.
          </p>

          <div className="profile-form">
            <label>Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
            />

            <label>Email Address</label>
            <input
              value={email}
              disabled
              readOnly
            />
            <small className="field-note">
              Email address cannot be changed here.
            </small>

            <label>About Me</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell the community about yourself..."
              rows={4}
            />

            <label>Technical Skills</label>
            <input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Java, Python, React"
            />

            <button
              className="profile-primary-btn"
              onClick={handleSaveProfile}
            >
              Save Changes
            </button>
          </div>
        </section>
      )}

      <section className="profile-panel">
        <h2>My Technical Skills</h2>
        <p className="panel-description">
          Technologies and skills in your developer profile.
        </p>

        <div className="skill-list">
          {skillList.length > 0 ? (
            skillList.map((skill, index) => (
              <span className="skill-tag" key={`${skill}-${index}`}>
                {skill}
              </span>
            ))
          ) : (
            <p className="empty-skills">
              No skills added yet. Use Edit Profile to add your skills.
            </p>
          )}
        </div>
      </section>

      <section className="profile-panel security-panel">
        <div className="security-heading">
          <div>
            <h2>Account Security</h2>
            <p className="panel-description">
              Keep your account secure by updating your password.
            </p>
          </div>

          <button
            className="profile-secondary-btn"
            onClick={() => setShowPasswordForm(!showPasswordForm)}
          >
            {showPasswordForm ? "Close" : "🔒 Change Password"}
          </button>
        </div>

        {showPasswordForm && (
          <div className="profile-form password-form">
            <label>Current Password</label>
            <input
              type="password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />

            <label>New Password</label>
            <input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <label>Confirm New Password</label>
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <button
              className="profile-primary-btn"
              onClick={handleChangePassword}
            >
              Update Password
            </button>
          </div>
        )}
      </section>

    </div>
  );
}

export default Profile;
