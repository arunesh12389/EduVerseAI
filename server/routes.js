// server/routes.js
import { createServer } from "http";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import Course from "./models/Course.js";
import Enrollment from "./models/Enrollment.js";
import Note from "./models/Note.js";
import Discussion from "./models/Discussion.js";
import Reply from "./models/Reply.js";
import AiChat from "./models/AiChat.js";

const JWT_SECRET = process.env.SESSION_SECRET || "development-secret-key";

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

export async function registerRoutes(app) {
  // ## AUTH ##
  app.post("/api/auth/signup", async (req, res, next) => {
    try {
      const { email, username, password } = req.body;

      let existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: "Email already exists" });
      }

      existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        ...req.body,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" });

      const userObject = user.toObject();
      delete userObject.password;

      res.status(201).json({ user: userObject, token });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/auth/login", async (req, res, next) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" });

      const userObject = user.toObject();
      delete userObject.password;

      res.json({ user: userObject, token });
    } catch (error) {
      next(error);
    }
  });

  // ## COURSES ##
  app.get("/api/courses", async (req, res, next) => {
    try {
      const courses = await Course.find().populate("instructorId", "fullName avatar");
      res.json(courses);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/courses/:id", async (req, res, next) => {
    try {
      const course = await Course.findById(req.params.id).populate("instructorId", "fullName avatar");
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/courses", authMiddleware, async (req, res, next) => {
    try {
      if (req.user.role !== "instructor") {
        return res.status(403).json({ error: "Only instructors can create courses" });
      }

      const course = await Course.create({
        ...req.body,
        instructorId: req.user._id,
      });
      res.status(201).json(course);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/instructor/courses", authMiddleware, async (req, res, next) => {
    try {
      if (req.user.role !== "instructor") {
        return res.status(403).json({ error: "Instructor access only" });
      }
      const courses = await Course.find({ instructorId: req.user._id });
      res.json(courses);
    } catch (error) {
      next(error);
    }
  });

  // ## ENROLLMENTS ##
  app.get("/api/enrollments", authMiddleware, async (req, res, next) => {
    try {
      const enrollments = await Enrollment.find({ studentId: req.userId }).populate({
        path: 'courseId',
        populate: {
          path: 'instructorId',
          select: 'fullName'
        }
      });
      res.json(enrollments);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/enrollments", authMiddleware, async (req, res, next) => {
    try {
      const { courseId } = req.body;
      const existing = await Enrollment.findOne({ courseId, studentId: req.userId });

      if (existing) {
        return res.status(400).json({ error: "Already enrolled in this course" });
      }

      const enrollment = await Enrollment.create({ courseId, studentId: req.userId });
      res.status(201).json(enrollment);
    } catch (error) {
      next(error);
    }
  });

  // ## NOTES ##
  app.get("/api/courses/:id/notes", async (req, res, next) => {
    try {
      const notes = await Note.find({ courseId: req.params.id }).populate("uploadedBy", "fullName avatar");
      res.json(notes);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/courses/:id/notes", authMiddleware, async (req, res, next) => {
    try {
      const note = await Note.create({
        ...req.body,
        courseId: req.params.id,
        uploadedBy: req.userId,
      });
      res.status(201).json(note);
    } catch (error) {
      next(error);
    }
  });
  
  app.get("/api/notes/:id", async (req, res, next) => {
    try {
      const note = await Note.findById(req.params.id).populate("uploadedBy", "fullName avatar");
      if (!note) {
        return res.status(404).json({ error: "Note not found" });
      }
      res.json(note);
    } catch (error) {
      next(error);
    }
  });

  // ## DISCUSSIONS ##
  app.get("/api/courses/:id/discussions", async (req, res, next) => {
    try {
      const discussions = await Discussion.find({ courseId: req.params.id }).populate("authorId", "fullName avatar");
      res.json(discussions);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/courses/:id/discussions", authMiddleware, async (req, res, next) => {
    try {
      const discussion = await Discussion.create({
        ...req.body,
        courseId: req.params.id,
        authorId: req.userId,
      });
      res.status(201).json(discussion);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/discussions/:id", async (req, res, next) => {
    try {
      const discussion = await Discussion.findById(req.params.id).populate("authorId", "fullName avatar");
      if (!discussion) {
        return res.status(404).json({ error: "Discussion not found" });
      }
      res.json(discussion);
    } catch (error) {
      next(error);
    }
  });
  
  // ## REPLIES ##
  app.get("/api/discussions/:id/replies", async (req, res, next) => {
    try {
      const replies = await Reply.find({ discussionId: req.params.id }).populate("authorId", "fullName avatar");
      res.json(replies);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/discussions/:id/replies", authMiddleware, async (req, res, next) => {
    try {
      const reply = await Reply.create({
        ...req.body,
        discussionId: req.params.id,
        authorId: req.userId,
      });
      res.status(201).json(reply);
    } catch (error) {
      next(error);
    }
  });
  
  // ## AI CHAT ##
  app.get("/api/notes/:id/chats", authMiddleware, async (req, res, next) => {
    try {
      const chats = await AiChat.find({ noteId: req.params.id, userId: req.userId }).sort({ createdAt: -1 });
      res.json(chats);
    } catch (error) {
      next(error);
    }
  });
  
  app.post("/api/notes/:id/ask", authMiddleware, async (req, res, next) => {
    try {
      const { question } = req.body;
      if (!question) {
        return res.status(400).json({ error: "Question is required" });
      }

      const note = await Note.findById(req.params.id);
      if (!note) {
        return res.status(404).json({ error: "Note not found" });
      }
      
      const startTime = Date.now();
      const aiAnswer = "This is a simulated AI response. The actual AI integration will provide real answers.";
      const responseTime = ((Date.now() - startTime) / 1000).toFixed(2);

      const chat = await AiChat.create({
        noteId: req.params.id,
        userId: req.userId,
        question,
        answer: aiAnswer,
        responseTime,
      });
      
      res.status(201).json(chat);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/ai-chats/recent", authMiddleware, async (req, res, next) => {
    try {
      const chats = await AiChat.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(10);
      res.json(chats);
    } catch (error) {
      next(error);
    }
  });

  // ## NEW DASHBOARD STATS ENDPOINT ##
  app.get("/api/dashboard-stats", authMiddleware, async (req, res, next) => {
    try {
      const [enrolledCourses, aiQuestions, discussionPosts] = await Promise.all([
        Enrollment.countDocuments({ studentId: req.userId }),
        AiChat.countDocuments({ userId: req.userId }),
        Discussion.countDocuments({ authorId: req.userId }),
      ]);

      res.json({
        enrolledCourses,
        aiQuestions,
        discussionPosts,
        learningStreak: 7, 
      });
    } catch (error) {
      next(error);
    }
  });

  // ## NEW INSTRUCTOR STATS ENDPOINT ##
  app.get("/api/instructor/stats", authMiddleware, async (req, res, next) => {
    try {
      if (req.user.role !== "instructor") {
        return res.status(403).json({ error: "Instructor access only" });
      }

      const courses = await Course.find({ instructorId: req.userId }).select('_id');
      const courseIds = courses.map(c => c._id);

      const [totalCourses, totalStudents, totalDiscussions] = await Promise.all([
        courses.length,
        Enrollment.distinct('studentId', { courseId: { $in: courseIds } }).then(ids => ids.length),
        Discussion.countDocuments({ courseId: { $in: courseIds } }),
      ]);
      
      res.json({ totalCourses, totalStudents, totalDiscussions });
    } catch (error) {
      next(error);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
} 