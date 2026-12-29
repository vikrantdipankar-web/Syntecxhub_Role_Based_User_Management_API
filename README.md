# Syntecxhub Role-Based User Management API

A REST API with role-based access control built with Node.js, Express and MongoDB (Mongoose). Users have a role (`user` or `admin`), the role is carried in the JWT, and only admins can manage other users. Built for the Syntecxhub Back-End Development Internship (Week 4, Project 1).

## Features
- Signup and login with bcrypt password hashing and JWT authentication
- Roles: `user` (default) and `admin`
- Role middleware (`restrictTo('admin')`) that checks the role from the JWT and from the database
- Admin endpoints to list users, block or unblock, and promote or demote
- A role sent at signup is ignored, so nobody can make themselves an admin
- Blocked users cannot log in, and their existing tokens stop working immediately
- Admins cannot block or demote themselves

## Tech Stack
Node.js, Express, MongoDB Atlas, Mongoose, bcryptjs, jsonwebtoken, dotenv, nodemon

## Setup
1. Clone the repository and run `npm install`
2. Copy `.env.example` to `.env` and fill in your own values
3. Run `npm run dev`

The server runs on `http://localhost:5000`.

## Creating the first admin
There is deliberately no public endpoint for this. Sign up normally, then run on your own machine:
```bash
node scripts/makeAdmin.js you@example.com
```
Log in again afterwards so the new token carries the `admin` role.

## Environment Variables
| Name | Description |
| :--- | :--- |
| PORT | Port the server runs on |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Long random string used to sign tokens |
| JWT_EXPIRES_IN | Token lifetime, for example `1h` |

## API Endpoints
| Method | URL | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | /api/auth/signup | Public | Register (always gets the `user` role) |
| POST | /api/auth/login | Public | Log in and receive a JWT |
| GET | /api/users/profile | Any logged-in user | Own profile, including role |
| GET | /api/admin/ping | Admin | Check admin access |
| GET | /api/admin/users | Admin | List users (`role`, `blocked`, `page`, `limit`) |
| GET | /api/admin/users/:id | Admin | Get one user |
| PATCH | /api/admin/users/:id/block | Admin | Block a user |
| PATCH | /api/admin/users/:id/unblock | Admin | Unblock a user |
| PATCH | /api/admin/users/:id/promote | Admin | Make a user an admin |
| PATCH | /api/admin/users/:id/demote | Admin | Make an admin a normal user |

Protected routes need this header:
```text
Authorization: Bearer <your token>
```

## Status Codes
- 200 OK, 201 Created
- 400 Bad Request (validation error, invalid ID, or acting on yourself)
- 401 Unauthorized (missing, invalid or expired token, wrong credentials)
- 403 Forbidden (not an admin, or account blocked)
- 404 Not Found (unknown user or route)
- 409 Conflict (email already registered)
- 500 Internal Server Error

## Not included
The optional audit log from the task sheet was not implemented.