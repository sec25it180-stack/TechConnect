
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import prisma from "../db.js";
import bcrypt from "bcryptjs";
import multer from "multer";
import supabase from "./supabase.js";

dotenv.config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// Home route
app.get("/", (req, res) => {
  res.send("TechConnect Backend is Running!");
});

// Database test route
app.get("/api/db-test", async (req, res) => {
  try {
    await prisma.$connect();

    res.json({
      success: true,
      message: "Database connected successfully!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Backend test route
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Backend API Working Successfully!",
  });
});

// User registration
app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.users.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    res.status(201).json({
      success: true,
      message: "Registration successful!",
      user: {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        avatar_url: user.avatar_url,
        bio: user.bio,
        skills: user.skills,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// User login
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await prisma.users.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    res.json({
      success: true,
      message: "Login successful!",
      user: {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        avatar_url: user.avatar_url,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
});

// Get all questions
app.get("/api/questions", async (req, res) => {
  try {
    const questions = await prisma.questions.findMany({
      include: {
        categories: true,
        users: true,
      },
      orderBy: {
        created_at: "desc",
      },
    });

    const safeQuestions = questions.map((question) => ({
      id: question.id.toString(),
      title: question.title,
      description: question.description,
      category: question.categories?.name || "General",
      created_at: question.created_at,
      user: question.users?.name || "Anonymous",
    }));

    res.json({
      success: true,
      questions: safeQuestions,
    });
  } catch (error) {
    console.error("Get questions error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load questions",
    });
  }
});

// Post a question
app.post("/api/questions", async (req, res) => {
  try {
    const { title, description, category, userId } = req.body;

    if (!title?.trim() || !description?.trim() || !category?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title, description and category are required",
      });
    }

    const categoryRecord = await prisma.categories.upsert({
      where: {
        name: category.trim(),
      },
      update: {},
      create: {
        name: category.trim(),
      },
    });

    const question = await prisma.questions.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        category_id: categoryRecord.id,
        user_id: userId ? BigInt(userId) : null,
      },
    });

    res.status(201).json({
      success: true,
      message: "Question posted successfully!",
      question: {
        ...question,
        id: question.id.toString(),
        category_id: question.category_id.toString(),
        user_id: question.user_id?.toString() || null,
      },
    });
  } catch (error) {
    console.error("Question error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to post question",
      error: error.message,
    });
  }
});

// Add a comment
app.post("/api/comments", async (req, res) => {
  try {
    const { questionId, content, userId } = req.body;

    if (!questionId || !content?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question ID and comment are required",
      });
    }

    const comment = await prisma.comments.create({
      data: {
        question_id: BigInt(questionId),
        user_id: userId ? BigInt(userId) : null,
        content: content.trim(),
      },
    });

    res.status(201).json({
      success: true,
      message: "Comment posted successfully!",
      comment: {
        id: comment.id.toString(),
        question_id: comment.question_id?.toString(),
        content: comment.content,
      },
    });
  } catch (error) {
    console.error("Comment error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to post comment",
    });
  }
});

// Get comments for a question
app.get("/api/comments/:questionId", async (req, res) => {
  try {
    const questionId = BigInt(req.params.questionId);

    const comments = await prisma.comments.findMany({
      where: {
        question_id: questionId,
      },
      include: {
        users: true,
      },
      orderBy: {
        created_at: "desc",
      },
    });

    const safeComments = comments.map((comment) => ({
      id: comment.id.toString(),
      content: comment.content,
      question_id: comment.question_id?.toString(),
      user: comment.users?.name || "Anonymous",
      created_at: comment.created_at,
    }));

    res.json({
      success: true,
      comments: safeComments,
    });
  } catch (error) {
    console.error("Get comments error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load comments",
    });
  }
});
// Update a comment
app.put("/api/comments/:id", async (req, res) => {
  try {
    const { content } = req.body;

    if (!content?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    const updatedComment = await prisma.comments.update({
      where: {
        id: BigInt(req.params.id),
      },
      data: {
        content: content.trim(),
      },
    });

    res.json({
      success: true,
      message: "Comment updated successfully!",
      comment: {
        id: updatedComment.id.toString(),
        content: updatedComment.content,
      },
    });

  } catch (error) {
    console.error("Update comment error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update comment",
    });
  }
});

// Delete a comment
app.delete("/api/comments/:id", async (req, res) => {
  try {
    await prisma.comments.delete({
      where: {
        id: BigInt(req.params.id),
      },
    });

    res.json({
      success: true,
      message: "Comment deleted successfully!",
    });
  } catch (error) {
    console.error("Delete comment error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete comment",
    });
  }
});

// Upload profile picture
app.post(
  "/api/profile/upload/:userId",
  upload.single("image"),
  async (req, res) => {
    try {
      const userId = BigInt(req.params.userId);

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a profile picture",
        });
      }

      if (!req.file.mimetype.startsWith("image/")) {
        return res.status(400).json({
          success: false,
          message: "Only image files are allowed",
        });
      }

      const fileName = `user-${userId}-${Date.now()}`;

      const { data, error } = await supabase.storage
        .from("profile-pictures")
        .upload(fileName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: true,
        });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from("profile-pictures")
        .getPublicUrl(data.path);

      const updatedUser = await prisma.users.update({
        where: { id: userId },
        data: {
          avatar_url: publicUrlData.publicUrl,
        },
      });

      res.json({
        success: true,
        message: "Profile picture uploaded successfully!",
        avatar_url: updatedUser.avatar_url,
      });
    } catch (error) {
      console.error("Picture upload error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to upload profile picture",
      });
    }
  }
);

// Update profile
app.put("/api/profile/:userId", async (req, res) => {
  try {
    const userId = BigInt(req.params.userId);
    const { name, bio, skills } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const updatedUser = await prisma.users.update({
      where: { id: userId },
      data: {
        name: name.trim(),
        bio: bio || "",
        skills: skills || "",
      },
    });

    res.json({
      success: true,
      message: "Profile updated successfully!",
      profile: {
        name: updatedUser.name,
        bio: updatedUser.bio,
        skills: updatedUser.skills,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
});

// Get user profile
app.get("/api/profile/:userId", async (req, res) => {
  try {
    const userId = BigInt(req.params.userId);

    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar_url: true,
        bio: true,
        skills: true,
        _count: {
          select: {
            questions: true,
            comments: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      profile: {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        avatar_url: user.avatar_url,
        bio: user.bio,
        skills: user.skills,
        totalQuestions: user._count.questions,
        totalComments: user._count.comments,
      },
    });
  } catch (error) {
    console.error("Profile error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load profile",
    });
  }
});

// Change password
app.put("/api/change-password/:userId", async (req, res) => {
  try {
    const userId = BigInt(req.params.userId);
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Both passwords are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const user = await prisma.users.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const passwordMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.users.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
      },
    });

    res.json({
      success: true,
      message: "Password changed successfully!",
    });
  } catch (error) {
    console.error("Change password error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to change password",
    });
  }
});

// Upvote or remove upvote from a question
app.post("/api/questions/:questionId/vote", async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    const questionId = BigInt(req.params.questionId);
    const numericUserId = BigInt(userId);

    const question = await prisma.questions.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    const existingVote = await prisma.votes.findFirst({
      where: {
        user_id: numericUserId,
        question_id: questionId,
      },
    });

    if (existingVote) {
      await prisma.votes.delete({
        where: {
          id: existingVote.id,
        },
      });

      const totalVotes = await prisma.votes.count({
        where: {
          question_id: questionId,
          vote_type: 1,
        },
      });

      return res.json({
        success: true,
        voted: false,
        totalVotes,
        message: "Upvote removed",
      });
    }

    await prisma.votes.create({
      data: {
        user_id: numericUserId,
        question_id: questionId,
        vote_type: 1,
      },
    });

    const totalVotes = await prisma.votes.count({
      where: {
        question_id: questionId,
        vote_type: 1,
      },
    });

    res.json({
      success: true,
      voted: true,
      totalVotes,
      message: "Question upvoted successfully!",
    });
  } catch (error) {
    console.error("Upvote error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to vote",
    });
  }
});

// Get question vote count and current user's vote status
app.get("/api/questions/:questionId/votes", async (req, res) => {
  try {
    const questionId = BigInt(req.params.questionId);
    const userId = req.query.userId;

    const totalVotes = await prisma.votes.count({
      where: {
        question_id: questionId,
        vote_type: 1,
      },
    });

    let voted = false;

    if (userId) {
      const existingVote = await prisma.votes.findFirst({
        where: {
          question_id: questionId,
          user_id: BigInt(userId),
          vote_type: 1,
        },
      });

      voted = Boolean(existingVote);
    }

    res.json({
      success: true,
      totalVotes,
      voted,
    });
  } catch (error) {
    console.error("Vote count error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to get vote count",
    });
  }
});

// Start backend server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
