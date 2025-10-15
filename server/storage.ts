import {
  type User,
  type InsertUser,
  type Course,
  type InsertCourse,
  type Enrollment,
  type InsertEnrollment,
  type Note,
  type InsertNote,
  type Discussion,
  type InsertDiscussion,
  type Reply,
  type InsertReply,
  type AiChat,
  type InsertAiChat,
  type CourseWithInstructor,
  type DiscussionWithAuthor,
  type NoteWithUploader,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getCourses(): Promise<CourseWithInstructor[]>;
  getCourse(id: string): Promise<CourseWithInstructor | undefined>;
  getCoursesByInstructor(instructorId: string): Promise<CourseWithInstructor[]>;
  createCourse(course: InsertCourse): Promise<Course>;

  getEnrollmentsByStudent(studentId: string): Promise<Enrollment[]>;
  getEnrollmentByCourseAndStudent(
    courseId: string,
    studentId: string
  ): Promise<Enrollment | undefined>;
  createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment>;

  getNotesByCourse(courseId: string): Promise<NoteWithUploader[]>;
  getNote(id: string): Promise<NoteWithUploader | undefined>;
  createNote(note: InsertNote): Promise<Note>;

  getDiscussionsByCourse(courseId: string): Promise<DiscussionWithAuthor[]>;
  getDiscussion(id: string): Promise<DiscussionWithAuthor | undefined>;
  createDiscussion(discussion: InsertDiscussion): Promise<Discussion>;

  getRepliesByDiscussion(discussionId: string): Promise<Reply[]>;
  createReply(reply: InsertReply): Promise<Reply>;

  getChatsByNote(noteId: string): Promise<AiChat[]>;
  getRecentChatsByUser(userId: string, limit?: number): Promise<AiChat[]>;
  createAiChat(chat: InsertAiChat): Promise<AiChat>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private courses: Map<string, Course>;
  private enrollments: Map<string, Enrollment>;
  private notes: Map<string, Note>;
  private discussions: Map<string, Discussion>;
  private replies: Map<string, Reply>;
  private aiChats: Map<string, AiChat>;

  constructor() {
    this.users = new Map();
    this.courses = new Map();
    this.enrollments = new Map();
    this.notes = new Map();
    this.discussions = new Map();
    this.replies = new Map();
    this.aiChats = new Map();

    this.seedData();
  }

  private async seedData() {
    const instructorId = randomUUID();
    const studentId = randomUUID();

    const instructor: User = {
      id: instructorId,
      username: "instructor",
      email: "instructor@example.com",
      password: "$2b$10$instructorhash",
      fullName: "Dr. Emily Johnson",
      role: "instructor",
      bio: "Computer Science Professor with 10 years of experience",
      avatar: null,
      createdAt: new Date(),
    };

    const student: User = {
      id: studentId,
      username: "student",
      email: "student@example.com",
      password: "$2b$10$studenthash",
      fullName: "Alex Smith",
      role: "student",
      bio: "Aspiring software engineer",
      avatar: null,
      createdAt: new Date(),
    };

    this.users.set(instructorId, instructor);
    this.users.set(studentId, student);

    const course1Id = randomUUID();
    const course2Id = randomUUID();

    const course1: Course = {
      id: course1Id,
      title: "Introduction to Machine Learning",
      description:
        "Learn the fundamentals of machine learning, including supervised and unsupervised learning, neural networks, and deep learning.",
      instructorId,
      thumbnail: null,
      category: "Computer Science",
      createdAt: new Date(),
    };

    const course2: Course = {
      id: course2Id,
      title: "Advanced Web Development",
      description:
        "Master modern web development with React, Node.js, and cloud deployment strategies.",
      instructorId,
      thumbnail: null,
      category: "Web Development",
      createdAt: new Date(),
    };

    this.courses.set(course1Id, course1);
    this.courses.set(course2Id, course2);

    const enrollment1Id = randomUUID();
    const enrollment1: Enrollment = {
      id: enrollment1Id,
      studentId,
      courseId: course1Id,
      progress: "35",
      enrolledAt: new Date(),
    };

    this.enrollments.set(enrollment1Id, enrollment1);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  async getCourses(): Promise<CourseWithInstructor[]> {
    const coursesArray = Array.from(this.courses.values());
    return Promise.all(
      coursesArray.map(async (course) => {
        const instructor = await this.getUser(course.instructorId);
        const enrollmentCount = Array.from(this.enrollments.values()).filter(
          (e) => e.courseId === course.id
        ).length;

        return {
          ...course,
          instructor: instructor
            ? {
                id: instructor.id,
                fullName: instructor.fullName,
                avatar: instructor.avatar,
              }
            : { id: "", fullName: "Unknown", avatar: null },
          enrollmentCount,
        };
      })
    );
  }

  async getCourse(id: string): Promise<CourseWithInstructor | undefined> {
    const course = this.courses.get(id);
    if (!course) return undefined;

    const instructor = await this.getUser(course.instructorId);
    const enrollmentCount = Array.from(this.enrollments.values()).filter(
      (e) => e.courseId === course.id
    ).length;

    return {
      ...course,
      instructor: instructor
        ? {
            id: instructor.id,
            fullName: instructor.fullName,
            avatar: instructor.avatar,
          }
        : { id: "", fullName: "Unknown", avatar: null },
      enrollmentCount,
    };
  }

  async getCoursesByInstructor(
    instructorId: string
  ): Promise<CourseWithInstructor[]> {
    const coursesArray = Array.from(this.courses.values()).filter(
      (c) => c.instructorId === instructorId
    );

    return Promise.all(
      coursesArray.map(async (course) => {
        const instructor = await this.getUser(course.instructorId);
        const enrollmentCount = Array.from(this.enrollments.values()).filter(
          (e) => e.courseId === course.id
        ).length;

        return {
          ...course,
          instructor: instructor
            ? {
                id: instructor.id,
                fullName: instructor.fullName,
                avatar: instructor.avatar,
              }
            : { id: "", fullName: "Unknown", avatar: null },
          enrollmentCount,
        };
      })
    );
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const id = randomUUID();
    const course: Course = { ...insertCourse, id, createdAt: new Date() };
    this.courses.set(id, course);
    return course;
  }

  async getEnrollmentsByStudent(studentId: string): Promise<Enrollment[]> {
    return Array.from(this.enrollments.values()).filter(
      (e) => e.studentId === studentId
    );
  }

  async getEnrollmentByCourseAndStudent(
    courseId: string,
    studentId: string
  ): Promise<Enrollment | undefined> {
    return Array.from(this.enrollments.values()).find(
      (e) => e.courseId === courseId && e.studentId === studentId
    );
  }

  async createEnrollment(
    insertEnrollment: InsertEnrollment
  ): Promise<Enrollment> {
    const id = randomUUID();
    const enrollment: Enrollment = {
      ...insertEnrollment,
      id,
      enrolledAt: new Date(),
      progress: insertEnrollment.progress || "0",
    };
    this.enrollments.set(id, enrollment);
    return enrollment;
  }

  async getNotesByCourse(courseId: string): Promise<NoteWithUploader[]> {
    const notesArray = Array.from(this.notes.values()).filter(
      (n) => n.courseId === courseId
    );

    return Promise.all(
      notesArray.map(async (note) => {
        const uploader = await this.getUser(note.uploadedBy);
        return {
          ...note,
          uploader: uploader
            ? {
                id: uploader.id,
                fullName: uploader.fullName,
                avatar: uploader.avatar,
              }
            : { id: "", fullName: "Unknown", avatar: null },
        };
      })
    );
  }

  async getNote(id: string): Promise<NoteWithUploader | undefined> {
    const note = this.notes.get(id);
    if (!note) return undefined;

    const uploader = await this.getUser(note.uploadedBy);
    return {
      ...note,
      uploader: uploader
        ? {
            id: uploader.id,
            fullName: uploader.fullName,
            avatar: uploader.avatar,
          }
        : { id: "", fullName: "Unknown", avatar: null },
    };
  }

  async createNote(insertNote: InsertNote): Promise<Note> {
    const id = randomUUID();
    const note: Note = { ...insertNote, id, uploadedAt: new Date() };
    this.notes.set(id, note);
    return note;
  }

  async getDiscussionsByCourse(
    courseId: string
  ): Promise<DiscussionWithAuthor[]> {
    const discussionsArray = Array.from(this.discussions.values()).filter(
      (d) => d.courseId === courseId
    );

    return Promise.all(
      discussionsArray.map(async (discussion) => {
        const author = await this.getUser(discussion.authorId);
        const replyCount = Array.from(this.replies.values()).filter(
          (r) => r.discussionId === discussion.id
        ).length;

        return {
          ...discussion,
          author: author
            ? {
                id: author.id,
                fullName: author.fullName,
                avatar: author.avatar,
              }
            : { id: "", fullName: "Unknown", avatar: null },
          replyCount,
        };
      })
    );
  }

  async getDiscussion(id: string): Promise<DiscussionWithAuthor | undefined> {
    const discussion = this.discussions.get(id);
    if (!discussion) return undefined;

    const author = await this.getUser(discussion.authorId);
    const replyCount = Array.from(this.replies.values()).filter(
      (r) => r.discussionId === discussion.id
    ).length;

    return {
      ...discussion,
      author: author
        ? {
            id: author.id,
            fullName: author.fullName,
            avatar: author.avatar,
          }
        : { id: "", fullName: "Unknown", avatar: null },
      replyCount,
    };
  }

  async createDiscussion(
    insertDiscussion: InsertDiscussion
  ): Promise<Discussion> {
    const id = randomUUID();
    const discussion: Discussion = {
      ...insertDiscussion,
      id,
      createdAt: new Date(),
      likes: "0",
    };
    this.discussions.set(id, discussion);
    return discussion;
  }

  async getRepliesByDiscussion(discussionId: string): Promise<Reply[]> {
    return Array.from(this.replies.values()).filter(
      (r) => r.discussionId === discussionId
    );
  }

  async createReply(insertReply: InsertReply): Promise<Reply> {
    const id = randomUUID();
    const reply: Reply = { ...insertReply, id, createdAt: new Date() };
    this.replies.set(id, reply);
    return reply;
  }

  async getChatsByNote(noteId: string): Promise<AiChat[]> {
    return Array.from(this.aiChats.values())
      .filter((c) => c.noteId === noteId)
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }

  async getRecentChatsByUser(
    userId: string,
    limit: number = 10
  ): Promise<AiChat[]> {
    return Array.from(this.aiChats.values())
      .filter((c) => c.userId === userId)
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit);
  }

  async createAiChat(insertChat: InsertAiChat): Promise<AiChat> {
    const id = randomUUID();
    const chat: AiChat = { ...insertChat, id, createdAt: new Date() };
    this.aiChats.set(id, chat);
    return chat;
  }
}

export const storage = new MemStorage();
