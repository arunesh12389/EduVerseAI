// storage.js
import { randomUUID } from "crypto";
import {
  insertUserSchema,
  insertCourseSchema,
  insertEnrollmentSchema,
  insertNoteSchema,
  insertDiscussionSchema,
  insertReplySchema,
  insertAiChatSchema,
} from "../shared/schema.js";

class MemStorage {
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

  async seedData() {
    const instructorId = randomUUID();
    const studentId = randomUUID();

    const instructor = {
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

    const student = {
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

    const course1 = {
      id: course1Id,
      title: "Introduction to Machine Learning",
      description:
        "Learn the fundamentals of machine learning, including supervised and unsupervised learning, neural networks, and deep learning.",
      instructorId,
      thumbnail: null,
      category: "Computer Science",
      createdAt: new Date(),
    };

    const course2 = {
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
    const enrollment1 = {
      id: enrollment1Id,
      studentId,
      courseId: course1Id,
      progress: "35",
      enrolledAt: new Date(),
    };

    this.enrollments.set(enrollment1Id, enrollment1);
  }

  async getUser(id) {
    return this.users.get(id);
  }

  async getUserByUsername(username) {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async getUserByEmail(email) {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(insertUser) {
    const id = randomUUID();
    const user = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  async getCourses() {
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

  async getCourse(id) {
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

  async getCoursesByInstructor(instructorId) {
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

  async createCourse(insertCourse) {
    const id = randomUUID();
    const course = { ...insertCourse, id, createdAt: new Date() };
    this.courses.set(id, course);
    return course;
  }

  async getEnrollmentsByStudent(studentId) {
    return Array.from(this.enrollments.values()).filter(
      (e) => e.studentId === studentId
    );
  }

  async getEnrollmentByCourseAndStudent(courseId, studentId) {
    return Array.from(this.enrollments.values()).find(
      (e) => e.courseId === courseId && e.studentId === studentId
    );
  }

  async createEnrollment(insertEnrollment) {
    const id = randomUUID();
    const enrollment = {
      ...insertEnrollment,
      id,
      enrolledAt: new Date(),
      progress: insertEnrollment.progress || "0",
    };
    this.enrollments.set(id, enrollment);
    return enrollment;
  }

  async getNotesByCourse(courseId) {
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

  async getNote(id) {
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

  async createNote(insertNote) {
    const id = randomUUID();
    const note = { ...insertNote, id, uploadedAt: new Date() };
    this.notes.set(id, note);
    return note;
  }

  async getDiscussionsByCourse(courseId) {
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

  async getDiscussion(id) {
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

  async createDiscussion(insertDiscussion) {
    const id = randomUUID();
    const discussion = {
      ...insertDiscussion,
      id,
      createdAt: new Date(),
      likes: "0",
    };
    this.discussions.set(id, discussion);
    return discussion;
  }

  async getRepliesByDiscussion(discussionId) {
    return Array.from(this.replies.values()).filter(
      (r) => r.discussionId === discussionId
    );
  }

  async createReply(insertReply) {
    const id = randomUUID();
    const reply = { ...insertReply, id, createdAt: new Date() };
    this.replies.set(id, reply);
    return reply;
  }

  async getChatsByNote(noteId) {
    return Array.from(this.aiChats.values())
      .filter((c) => c.noteId === noteId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }

  async getRecentChatsByUser(userId, limit = 10) {
    return Array.from(this.aiChats.values())
      .filter((c) => c.userId === userId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit);
  }

  async createAiChat(insertChat) {
    const id = randomUUID();
    const chat = { ...insertChat, id, createdAt: new Date() };
    this.aiChats.set(id, chat);
    return chat;
  }
}

export const storage = new MemStorage();
