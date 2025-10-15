import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
  insertUserSchema,
  insertCourseSchema,
  insertEnrollmentSchema,
  insertNoteSchema,
  insertDiscussionSchema,
  insertReplySchema,
  insertAiChatSchema,
} from "@shared/schema";

const JWT_SECRET = process.env.SESSION_SECRET || "development-secret-key";

interface AuthRequest extends Request {
  userId?: string;
  user?: any;
}

const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;

    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);

      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already exists" });
      }

      const existingUsername = await storage.getUserByUsername(
        validatedData.username
      );
      if (existingUsername) {
        return res.status(400).json({ error: "Username already exists" });
      }

      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
        expiresIn: "7d",
      });

      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Invalid data" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res
          .status(400)
          .json({ error: "Email and password are required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
        expiresIn: "7d",
      });

      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Login failed" });
    }
  });

  app.get("/api/courses", async (req: Request, res: Response) => {
    try {
      const courses = await storage.getCourses();
      res.json(courses);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/courses/:id", async (req: Request, res: Response) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }
      res.json(course);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post(
    "/api/courses",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const user = req.user;
        if (user.role !== "instructor") {
          return res
            .status(403)
            .json({ error: "Only instructors can create courses" });
        }

        const validatedData = insertCourseSchema.parse({
          ...req.body,
          instructorId: user.id,
        });

        const course = await storage.createCourse(validatedData);
        res.json(course);
      } catch (error: any) {
        res.status(400).json({ error: error.message || "Invalid data" });
      }
    }
  );

  app.get(
    "/api/instructor/courses",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const user = req.user;
        if (user.role !== "instructor") {
          return res.status(403).json({ error: "Instructor access only" });
        }

        const courses = await storage.getCoursesByInstructor(user.id);
        res.json(courses);
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    }
  );

  app.get(
    "/api/enrollments",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const enrollments = await storage.getEnrollmentsByStudent(
          req.userId!
        );

        const enrichedEnrollments = await Promise.all(
          enrollments.map(async (enrollment) => {
            const course = await storage.getCourse(enrollment.courseId);
            return {
              ...enrollment,
              course,
            };
          })
        );

        res.json(enrichedEnrollments);
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    }
  );

  app.get(
    "/api/enrollments/:courseId",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const enrollment = await storage.getEnrollmentByCourseAndStudent(
          req.params.courseId,
          req.userId!
        );
        res.json(enrollment || null);
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    }
  );

  app.post(
    "/api/enrollments",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const validatedData = insertEnrollmentSchema.parse({
          ...req.body,
          studentId: req.userId,
        });

        const existing = await storage.getEnrollmentByCourseAndStudent(
          validatedData.courseId,
          validatedData.studentId
        );

        if (existing) {
          return res
            .status(400)
            .json({ error: "Already enrolled in this course" });
        }

        const enrollment = await storage.createEnrollment(validatedData);
        res.json(enrollment);
      } catch (error: any) {
        res.status(400).json({ error: error.message || "Invalid data" });
      }
    }
  );

  app.get("/api/courses/:id/notes", async (req: Request, res: Response) => {
    try {
      const notes = await storage.getNotesByCourse(req.params.id);
      res.json(notes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post(
    "/api/courses/:id/notes",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const validatedData = insertNoteSchema.parse({
          ...req.body,
          courseId: req.params.id,
          uploadedBy: req.userId,
        });

        const note = await storage.createNote(validatedData);
        res.json(note);
      } catch (error: any) {
        res.status(400).json({ error: error.message || "Invalid data" });
      }
    }
  );

  app.get("/api/notes/:id", async (req: Request, res: Response) => {
    try {
      const note = await storage.getNote(req.params.id);
      if (!note) {
        return res.status(404).json({ error: "Note not found" });
      }
      res.json(note);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/notes/:id/chats", async (req: Request, res: Response) => {
    try {
      const chats = await storage.getChatsByNote(req.params.id);
      res.json(chats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post(
    "/api/notes/:id/ask",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const { question } = req.body;
        if (!question) {
          return res.status(400).json({ error: "Question is required" });
        }

        const note = await storage.getNote(req.params.id);
        if (!note) {
          return res.status(404).json({ error: "Note not found" });
        }

        const startTime = Date.now();
        const aiAnswer =
          "This is a simulated AI response. The actual AI integration with FastAPI and Groq will provide real answers based on the PDF content. For now, this demonstrates the flow: your question has been received and processed.";
        const responseTime = ((Date.now() - startTime) / 1000).toFixed(2);

        const validatedData = insertAiChatSchema.parse({
          noteId: req.params.id,
          userId: req.userId,
          question,
          answer: aiAnswer,
          responseTime,
        });

        const chat = await storage.createAiChat(validatedData);
        res.json(chat);
      } catch (error: any) {
        res.status(400).json({ error: error.message || "Invalid data" });
      }
    }
  );

  app.get(
    "/api/ai-chats/recent",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const chats = await storage.getRecentChatsByUser(req.userId!, 10);
        res.json(chats);
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    }
  );

  app.get(
    "/api/courses/:id/discussions",
    async (req: Request, res: Response) => {
      try {
        const discussions = await storage.getDiscussionsByCourse(
          req.params.id
        );
        res.json(discussions);
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    }
  );

  app.post(
    "/api/courses/:id/discussions",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const validatedData = insertDiscussionSchema.parse({
          ...req.body,
          courseId: req.params.id,
          authorId: req.userId,
        });

        const discussion = await storage.createDiscussion(validatedData);
        res.json(discussion);
      } catch (error: any) {
        res.status(400).json({ error: error.message || "Invalid data" });
      }
    }
  );

  app.get("/api/discussions/:id", async (req: Request, res: Response) => {
    try {
      const discussion = await storage.getDiscussion(req.params.id);
      if (!discussion) {
        return res.status(404).json({ error: "Discussion not found" });
      }
      res.json(discussion);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get(
    "/api/discussions/:id/replies",
    async (req: Request, res: Response) => {
      try {
        const replies = await storage.getRepliesByDiscussion(req.params.id);
        res.json(replies);
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    }
  );

  app.post(
    "/api/discussions/:id/replies",
    authMiddleware,
    async (req: AuthRequest, res: Response) => {
      try {
        const validatedData = insertReplySchema.parse({
          ...req.body,
          discussionId: req.params.id,
          authorId: req.userId,
        });

        const reply = await storage.createReply(validatedData);
        res.json(reply);
      } catch (error: any) {
        res.status(400).json({ error: error.message || "Invalid data" });
      }
    }
  );

  const httpServer = createServer(app);

  return httpServer;
}
