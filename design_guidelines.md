# EduVerse Design Guidelines

## Design Approach

**Hybrid Approach:** Drawing from Material Design principles for educational clarity combined with modern SaaS aesthetics (Linear/Notion influence) for a professional, engaging learning environment.

**Key Design Principles:**
- Clear information hierarchy for learning content
- Trustworthy, calming visual design
- Efficient navigation between courses, notes, and discussions
- Visual distinction between student and instructor interfaces
- Emphasis on content readability and accessibility

---

## Core Design Elements

### A. Color Palette

**Primary Colors (Dark Mode):**
- Primary: 220 90% 56% (Deep blue - trust, learning)
- Primary Hover: 220 90% 48%
- Background: 222 47% 11% (Dark slate)
- Surface: 217 33% 17% (Elevated cards)
- Border: 217 33% 24%

**Primary Colors (Light Mode):**
- Primary: 220 90% 56%
- Primary Hover: 220 90% 48%
- Background: 0 0% 100%
- Surface: 220 14% 96%
- Border: 220 13% 91%

**Accent Colors:**
- Success/AI Active: 142 76% 45% (Green for AI responses, completions)
- Warning: 38 92% 50% (Amber for notifications)
- Instructor Role: 271 76% 53% (Purple for instructor-specific UI)

**Text:**
- Primary Text (Dark): 210 40% 98%
- Secondary Text (Dark): 215 20% 65%
- Primary Text (Light): 222 47% 11%
- Secondary Text (Light): 215 16% 47%

### B. Typography

**Font Families:**
- Headings: Inter (Google Fonts) - weights 600, 700
- Body: Inter - weights 400, 500, 600
- Code/Monospace: JetBrains Mono (for API responses, technical content)

**Type Scale:**
- Hero/Page Title: text-4xl md:text-5xl font-bold
- Section Headers: text-2xl md:text-3xl font-semibold
- Card Titles: text-lg font-semibold
- Body Text: text-base
- Small/Meta: text-sm text-secondary

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Component padding: p-4 to p-6
- Section spacing: py-12 md:py-20
- Card gaps: gap-6 to gap-8
- Container max-width: max-w-7xl

**Grid Systems:**
- Course Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Dashboard Stats: grid-cols-2 md:grid-cols-4
- Forum Posts: Single column max-w-4xl

### D. Component Library

**Navigation:**
- Top navbar with logo, main nav links, user menu
- Role-based navigation (student view vs instructor view)
- Sidebar for course navigation with collapsible sections
- Breadcrumb navigation for deep pages

**Course Cards:**
- Featured image or gradient placeholder
- Course title, instructor name, enrollment count
- Progress bar for enrolled students
- CTAs: "View Course" or "Enroll Now"
- Hover state with subtle lift (shadow-lg)

**PDF Viewer Interface:**
- Split layout: PDF preview (left 60%) + AI Chat (right 40%)
- Sticky "Ask AI" button overlaying PDF viewer
- Chat interface with message bubbles (user vs AI distinguished)
- Loading spinner with "AI is thinking..." state

**Discussion Forum:**
- Thread cards with vote count, reply count, author avatar
- Tag system for categorization
- Expandable replies with nested indentation (max 2 levels)
- Rich text editor for posting with formatting toolbar

**Dashboard Components:**
- Stat cards with icon, number, and trend indicator
- Recent activity feed with timestamps
- Course progress rings/bars
- Quick action buttons

**Forms:**
- Floating labels for inputs
- Validation states (error border-red-500, success border-green-500)
- File upload dropzone with drag-and-drop
- Multi-step forms for course creation

**Data Displays:**
- Table for quiz results, student lists (with sorting)
- Timeline for activity history
- Badge system for achievements, course completion

### E. Animations

Use sparingly - only for meaningful feedback:
- Button hover: subtle scale (hover:scale-105)
- Card hover: shadow transition
- Loading states: pulse animation
- Success states: checkmark animation (scale + fade in)
- Page transitions: fade-in only

---

## Images

**Hero Section:**
- Large background image showing diverse students collaborating/studying
- Image should be subtly darkened (overlay with bg-black/40) for text readability
- Dimensions: Full viewport height (min-h-screen) on landing page
- Placement: Homepage hero only

**Course Thumbnails:**
- 16:9 aspect ratio placeholder images
- Use gradient backgrounds when no image (based on course category)
- Icons representing subject matter

**Instructor/Student Avatars:**
- Circular avatars (40px default, 64px for profiles)
- Fallback to initials with colored background

**PDF Preview:**
- Embedded PDF viewer or thumbnail grid
- Pagination controls below

**Empty States:**
- Illustration or icon for "No courses yet", "No discussions"
- Encouraging CTA below

---

## Key Page Layouts

**Landing Page:**
- Hero with CTA ("Start Learning" + "For Instructors")
- Features grid (AI Q&A, Discussion Forums, Progress Tracking)
- Course preview carousel
- Testimonial section with student quotes
- Footer with links

**Student Dashboard:**
- Top stats: Enrolled courses, Completed, Hours spent
- "Continue Learning" section with recent courses
- Recent AI Q&A history
- Upcoming deadlines/quizzes

**Course Detail Page:**
- Header: Title, instructor, enroll button
- Tab navigation: Overview, Notes, Discussions, Quizzes
- Sidebar: Course outline with check marks for completion

**PDF Viewer + AI Chat:**
- 60/40 split (responsive: stack on mobile)
- PDF controls: zoom, page navigation
- Chat panel: scrollable history, input at bottom
- "Copy answer" button on AI responses

**Instructor Dashboard:**
- Student analytics charts
- Course management table
- Upload new content section
- Recent student questions needing attention

This design system creates a professional, focused learning environment that balances educational functionality with modern web aesthetics.