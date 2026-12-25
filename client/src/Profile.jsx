import React, { useState, useEffect } from "react";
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
return (
<div className="profile-page">
<h1>My Profile</h1>

  <div className="profile-card">
    {avatar ? (
<img
src={avatar}
alt="Profile"
className="profile-avatar"
style={{
width: "120px",
height: "120px",
borderRadius: "50%",
objectFit: "cover",
}}
/>
) : (

  <div className="profile-avatar">👩‍💻</div>
)}<label style={{ display: "block", margin: "12px 0" }}>
<input
type="file"
accept="image/*"
onChange={handleImageUpload}
/>
</label>

{uploading && <p>Uploading picture...</p>}

    {editing ? (
      <>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your Name"
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
        />
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Your Bio"
        />
        <input
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="Your Skills"
        />
        <button onClick={handleSaveProfile}>
  Save Profile
</button>
      </>
    ) : (
      <>
        <h2>{name}</h2>
        <p>{email}</p>
        <p>{bio}</p>

        <h3>My Skills</h3>
        <p>{skills}</p>

        <h3>My Activity</h3>
        <p>Total Questions Posted: {totalQuestions}</p>
        <p>Total Comments Posted: {totalComments}</p>

        <button onClick={() => setEditing(true)}>
          Edit Profile
        </button>
        <button onClick={() => setShowPasswordForm(!showPasswordForm)}>
  Change Password
</button>
      </>
      
    )}
    {showPasswordForm && (

  <div className="password-form">
    <h3>Change Password</h3><input
  type="password"
  placeholder="Current Password"
  value={currentPassword}
  onChange={(e) => setCurrentPassword(e.target.value)}
/>

<input
  type="password"
  placeholder="New Password"
  value={newPassword}
  onChange={(e) => setNewPassword(e.target.value)}
/>

<input
  type="password"
  placeholder="Confirm New Password"
  value={confirmPassword}
  onChange={(e) => setConfirmPassword(e.target.value)}
/>

<button onClick={handleChangePassword}>
  Update Password
</button>

<button onClick={() => setShowPasswordForm(false)}>
  Cancel
</button>

  </div>
)}
  </div>
</div>

);
}

export default Profile;