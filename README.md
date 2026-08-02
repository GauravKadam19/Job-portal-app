# CareerBridge — Job Portal

A role-based full-stack job portal built with Node.js and Express, enabling recruiters to post and manage job listings while job seekers search, apply, and track their applications.

## Features

- Role-based access for recruiters and job seekers with separate signup/login flows
- JWT-based authentication with salted password hashing
- Ownership checks so recruiters can only manage their own job postings
- Job posting, editing, deleting, and status toggling (open/closed)
- Multi-field job search and filtering by title, location, job type, experience, and CTC
- Apply flow with resume link and cover letter, with duplicate-application prevention
- Application status tracking (applied/shortlisted/rejected/hired) for job seekers
- Applicant review and status updates for recruiters
- Profile management for both roles, including password change with verification
- RESTful API design following MVC architecture

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth:** JWT, cookie-based sessions
- **Views:** EJS, Bootstrap
