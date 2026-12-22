# Project Entity-Relationship (ER) Diagram & Interview Guide

This document contains the Entity-Relationship (ER) Diagram for the **AI Video/Course Generator** project. It also provides a step-by-step guide on how to analyze a database schema and draw ER diagrams during interviews.

---

## 1. Visual Box Diagram (ASCII Art)

```text
                            +-------------------------+
                            |      Verification       |
                            +-------------------------+
                            | PK | id                 |
                            |    | identifier, value  |
                            |    | expiresAt          |
                            +-------------------------+

 +-----------------------+  +-------------------------+  +-----------------------+
 |        Session        |  |          User           |  |        Account        |
 +-----------------------+  +-------------------------+  +-----------------------+
 | PK | id               |  | PK | id                 |  | PK | id               |
 | UK | token            |  |    | name               |  |    | providerId       |
 |    | expiresAt        |  | UK | email              |  |    | accountId        |
 | FK | userId  ----------> |    | emailVerified      | <---------- userId  |
 +-----------------------+  |    | image              |  +-----------------------+
                            +------------+------------+
                                         |
                                  +------+------+
                                  |             |
                                  | (1 : N)     | (1 : N)
                                  v             v
 +-----------------------+  +----+----+  +------+------+
 |       ProductAd       |  |  (1:N)  |  |   Course    |
 +-----------------------+  |         |  +-------------+
 | PK | id               |  |         |  | PK | id     |
 |    | productName      |  |         |  | UK | courseId
 |    | description      |  |         |  |    | name   |
 |    | audience, style  |  |         |  |    | desc   |
 |    | storyboard, assets| |         |  | FK | userId |
 | FK | userId  <-----------+         |  +------+------+
 +-----------------------+            |         |
                                      |         | (1 : N)
                                      |         v
                                      |  +-------------+
                                      |  |   Chapter   |
                                      |  +-------------+
                                      |  | PK | id     |
                                      |  |    | title  |
                                      |  | FK | courseId
                                      |  +------+------+
                                      |         |
                                      |         | (1 : N)
                                      |         v
                                      |  +-------------+
                                      |  |    Slide    |
                                      |  +-------------+
                                      |  | PK | id     |
                                      |  |    | index  |
                                      |  |    | title  |
                                      |  | FK | chapterId
                                      +> +-------------+
```

---

## 2. ER Diagram (Mermaid Representation)

You can render this diagram in VS Code (using a Markdown previewer with Mermaid support), on GitHub, or by pasting it into [mermaid.live](https://mermaid.live).

```mermaid
erDiagram
    User ||--o{ Session : "has"
    User ||--o{ Account : "has"
    User ||--o{ Course : "creates"
    User ||--o{ ProductAd : "generates"
    Course ||--|{ Chapter : "contains"
    Chapter ||--|{ Slide : "consists_of"

    User {
        string id PK
        string name
        string email UK
        boolean emailVerified
        string image
        datetime createdAt
        datetime updatedAt
    }

    Session {
        string id PK
        datetime expiresAt
        string token UK
        datetime createdAt
        datetime updatedAt
        string ipAddress
        string userAgent
        string userId FK
    }

    Account {
        string id PK
        string accountId
        string providerId
        string userId FK
        string accessToken
        string refreshToken
        string idToken
        datetime accessTokenExpiresAt
        datetime refreshTokenExpiresAt
        string scope
        string password
        datetime createdAt
        datetime updatedAt
    }

    Verification {
        string id PK
        string identifier
        string value
        datetime expiresAt
        datetime createdAt
        datetime updatedAt
    }

    ProductAd {
        string id PK
        string productName
        string description
        string audience
        string style
        json storyboard
        json assets
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    Course {
        string id PK
        string courseId UK
        string courseName
        string courseDescription
        string level
        int totalChapters
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    Chapter {
        string id PK
        string chapterId
        string chapterTitle
        string_array subContent
        string courseId FK
        datetime createdAt
        datetime updatedAt
    }

    Slide {
        string id PK
        int slideIndex
        string slideId
        string title
        string subtitle
        string audioFileName
        string interactiveCode
        string narration
        string chapterId FK
        datetime createdAt
        datetime updatedAt
    }
```

---

## 2. Table-by-Table Details & Cardinatlities

### core Auth & User Tables
1. **User**
   - **Role**: Represents users registered in the system.
   - **Relationships**:
     - One-to-Many with `Session` (a user can have multiple login sessions).
     - One-to-Many with `Account` (a user can link multiple OAuth providers/credentials).
     - One-to-Many with `Course` (a user can generate/own multiple courses).
     - One-to-Many with `ProductAd` (a user can generate multiple promotional video ads).

2. **Session**
   - **Role**: Tracks active user sessions.
   - **Foreign Key**: `userId` references `User(id)` (Cascade delete: if user is deleted, sessions are deleted).

3. **Account**
   - **Role**: Holds OAuth details (Google, GitHub credentials, or password-based credentials).
   - **Foreign Key**: `userId` references `User(id)`.

4. **Verification**
   - **Role**: Used for password reset, email verifications, etc. It functions independently (does not have a hard foreign key relationship mapped in prisma, queried programmatically by identifier/token).

### Core Business Logic Tables
5. **ProductAd**
   - **Role**: Stores generated AI Product Advertisements (contains product name, target audience, styling, storyboard, and assets).
   - **Foreign Key**: `userId` references `User(id)`.

6. **Course**
   - **Role**: Stores the metadata of an AI-generated course (name, description, difficulty level, total chapters).
   - **Foreign Key**: `userId` references `User(id)`.
   - **Relationships**: One-to-Many with `Chapter`.

7. **Chapter**
   - **Role**: Stores the chapters belonging to a course (title, list of sub-contents/topics).
   - **Foreign Key**: `courseId` references `Course(id)` (Cascade delete).
   - **Relationships**: One-to-Many with `Slide`.

8. **Slide**
   - **Role**: Stores individual slides for a chapter (index, title, subtitle, narration voiceover script, audio filename, interactive sandbox code).
   - **Foreign Key**: `chapterId` references `Chapter(id)` (Cascade delete).

---

## 3. How to Draw an ER Diagram from a Database Schema (Step-by-Step)

If an interviewer asks you to draw an ER diagram, follow this structured roadmap:

### Step 1: Identify the Entities (Tables)
Look at your database schema (e.g., `schema.prisma` file or SQL DDL) and write down the list of all entities (tables/models).
*Example in this project*: User, ProductAd, Session, Account, Verification, Course, Chapter, Slide.

### Step 2: Establish the Primary & Foreign Keys
For each entity, determine:
- What uniquely identifies a row? (**Primary Key - PK**, e.g., `id`).
- What links this table to another table? (**Foreign Key - FK**, e.g., `userId`, `courseId`).
- Draw these connections as lines.

### Step 3: Determine the Cardinality (Relationships)
Ask yourself: **"How many of Entity B can associate with one of Entity A?"**
- **One-to-Many (`1 : N`)**: A `User` can create many `Courses`, but a `Course` belongs to exactly one `User`.
- **Many-to-Many (`M : N`)**: E.g., if students could enroll in multiple courses, and courses had multiple students. (Not present in this app's current schema).
- **One-to-One (`1 : 1`)**: E.g., if a User had exactly one UserProfile table.

*Representing Cardinality in ER notation (Crow's Foot Notation)*:
- `||--o{` : Exactly 1 on the left side, Zero or Many on the right side.
- `||--|{` : Exactly 1 on the left side, One or Many on the right side.

### Step 4: Add Key Attributes
You do not need to draw *every single attribute* if the table is massive. Instead, focus on:
1. **Primary Keys (PK)** and **Foreign Keys (FK)**.
2. **Unique constraints (UK)** (like `email` or `courseId`).
3. 2-3 critical business attributes (e.g., `courseName` for Course, `title` for Slide).

---

## 4. How to Talk About it in an Interview (Pro Tips)

When asked: **"Can you walk me through the ER diagram or database design of your project?"**

1. **Start with the Core Domain (The "Why")**:
   > *"Our project is an AI-powered course and video generator. At its core, the main business flow revolves around a **User** who can create multiple **Courses** and **ProductAds**. A **Course** acts as a container, which is broken down into multiple **Chapters**, and each **Chapter** contains a sequence of **Slides**."*

2. **Explain the Auth System (The "How it is secured")**:
   > *"To handle authentication, we use a standard NextAuth/Auth.js schema consisting of **User**, **Session**, **Account** (for credentials and OAuth providers), and **Verification** tokens. We use Cascade deletion so that if a User deletes their account, all related Sessions, Accounts, Courses, and Product Ads are automatically cleaned up in the database."*

3. **Discuss Performance & Design Decisions**:
   - **Indexing**: Notice the `@@index([userId])` on Session/Account/Course and `@@index([courseId])` on Chapter. Explain:
     > *"To optimize querying speeds, we have index constraints on foreign keys (like `userId` and `courseId`) because we frequently fetch courses/chapters associated with a specific logged-in user."*
   - **NoSQL-like Fields inside PostgreSQL**: Explain:
     > *"For complex unstructured data, like storyboards, assets, and chapter sub-contents, we leverage PostgreSQL's native **JSON/Array** support (`Json` in ProductAd, `String[]` in Chapter). This prevents us from over-normalizing and creating unnecessary tables for static list items."*

4. **Live Drawing Strategy**:
   - Draw the **User** box in the center.
   - Branch out the auth tables (Session, Account) to one side.
   - Branch out the core business entities (Course -> Chapter -> Slide) to the other side.
   - Draw the ProductAd branch directly from User.
   - Draw lines showing the One-to-Many links.
