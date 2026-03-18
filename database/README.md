# HireHub — Database

## Technology Used

**MongoDB** — a NoSQL document database.  
**Mongoose** — ODM (Object Document Mapper) for Node.js to interact with MongoDB.

---

## Database Name

```
hirehub
```

---

## How to Connect

1. Install and open **MongoDB Compass**
2. Click **Connect** using the default connection string:
   ```
   mongodb://localhost:27017
   ```
3. You will see the `hirehub` database appear after the backend server is started.

---

## Collections

The database has **3 collections:**

| Collection | Description |
|---|---|
| `users` | All registered users (Students, Employers, Admins) |
| `jobs` | Job listings posted by Employers |
| `applications` | Job applications submitted by Students |

See [`schema.md`](./schema.md) for full field details of each collection.

---

## Connection Code

The database connection is handled in `backend/config/db.js` using the URI stored in `backend/.env`:

```
MONGO_URI=mongodb://localhost:27017/hirehub
```

---

## Why MongoDB?

- Flexible schema — easy to add fields as the project grows
- Works great with Node.js and Mongoose
- Free to use locally with MongoDB Compass
- Simple to query and manage during development
