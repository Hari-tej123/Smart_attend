# SmartAttend

A college attendance system with separate logins for faculty and students.

## Features

- **Registration and login:** only institute email addresses found in the college records can register. Passwords are hashed with bcrypt.
- **Marking attendance:** faculty tick only the absent students. Everyone else in the course is recorded as present.
- **Reports:** faculty see each student's attendance percentage for a course.
- **Low-attendance emails:** when a report is generated, students below 75% are emailed if their class count is a multiple of 6.
- **Student view:** students pick a semester and course to see their daily attendance and percentage.

## Tech stack

HTML, CSS, JavaScript, Node.js, Express, MySQL, bcrypt, Nodemailer

## Run it on your computer

You need Node.js 20.12 or later, MySQL, and [live-server](https://www.npmjs.com/package/live-server) (`npm install -g live-server`).

1. Create a MySQL database called `college` with the tables below.
2. In the `Backend` folder, copy `.env.example` to `.env` and fill in your own values.
3. Install and start everything:

   ```
   cd Backend
   npm install
   npm start
   ```

`npm start` runs the five backend servers and opens the frontend.

| Server | Port |
|---|---|
| Courses | 3000 |
| Faculty courses | 4000 |
| Attendance and reports | 4001 |
| Login | 5000 |
| Registration | 5001 |

### Database tables

These are the columns the code uses:

| Table | Columns |
|---|---|
| `student` | `student_id`, `roll_no`, `name`, `email_id` |
| `faculty` | `email_id` |
| `course` | `course_id`, `course_name`, `semester` |
| `reg_sem` | `student_id`, `course_id`, `semester` |
| `fac_assign` | `fac_id`, `course_id`, `email_id` |
| `attendance` | `attendance_id`, `student_id`, `course_id`, `date`, `status` (unique on student, course and date) |
| `web_registered` | `username`, `password`, `email` |

`password` must hold at least 60 characters, the length of a bcrypt hash.
