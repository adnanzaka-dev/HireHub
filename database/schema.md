# HireHub — Database Schema Documentation

> **Database:** MongoDB (NoSQL)  
> **ODM:** Mongoose  
> **Database Name:** `hirehub`

---

## Collections

### 1. `users`

Stores all registered users — Students, Employers, and Admins.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Auto-generated unique ID |
| `name` | String | Full name of the user |
| `email` | String | Unique email address (lowercase) |
| `password` | String | Bcrypt hashed password |
| `role` | String | `student`, `employer`, or `admin` |
| `phone` | String | Contact number |
| `rollNumber` | String | Student roll number |
| `department` | String | e.g. Computer Science, Software Engineering |
| `yearOfStudy` | String | 1st Year / 2nd Year / 3rd Year / 4th Year |
| `cgpa` | Number | CGPA (0.0 – 4.0) |
| `skills` | Array | List of skills e.g. `["JavaScript", "Python"]` |
| `bio` | String | Short profile description |
| `resumeUrl` | String | Link to uploaded resume |
| `companyName` | String | Employer's company name |
| `industry` | String | Employer's industry |
| `isApproved` | Boolean | Employer approval status (Admin approves) |
| `profileComplete` | Number | Profile completion percentage (0–100) |
| `isActive` | Boolean | Account active status |
| `firebaseUid` | String | Firebase Auth UID |
| `createdAt` | Date | Auto timestamp |
| `updatedAt` | Date | Auto timestamp |

---

### 2. `jobs`

Stores job listings posted by employers.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Auto-generated unique ID |
| `title` | String | Job title e.g. "Frontend Developer" |
| `company` | String | Company name |
| `description` | String | Full job description |
| `requirements` | Array | List of requirements |
| `location` | String | Job location |
| `type` | String | Full-time / Part-time / Internship |
| `postedBy` | ObjectId | Reference to `users._id` (employer) |
| `isActive` | Boolean | Whether job is still open |
| `createdAt` | Date | Auto timestamp |
| `updatedAt` | Date | Auto timestamp |

---

### 3. `applications`

Stores job applications submitted by students.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Auto-generated unique ID |
| `job` | ObjectId | Reference to `jobs._id` |
| `applicant` | ObjectId | Reference to `users._id` (student) |
| `status` | String | `pending`, `reviewed`, `accepted`, `rejected` |
| `coverLetter` | String | Optional cover letter |
| `appliedAt` | Date | Date of application |
| `createdAt` | Date | Auto timestamp |
| `updatedAt` | Date | Auto timestamp |

---

## Relationships

```
users (employer) ──── posts ────► jobs
users (student)  ──── applies ──► applications
jobs             ──── has ──────► applications
```

---

## Notes

- Passwords are **never stored in plain text** — bcryptjs hashes them before saving.
- Employer accounts have `isApproved: false` by default — an Admin must approve them.
- MongoDB auto-generates `_id`, `createdAt`, and `updatedAt` fields via Mongoose `timestamps: true`.
