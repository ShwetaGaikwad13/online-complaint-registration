# ComplaintCare — Online Complaint Registration & Management System

A full-stack web application built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and JavaScript for registering, tracking, assigning, and resolving complaints with **Role-Based Access Control (RBAC)**, audit logging, and multi-role dashboards.

- **Live Deployment:** https://n-lgv4.onrender.com
- **Repository:** https://github.com/ShwetaGaikwad13/online-complaint-registration

---

## System Architecture & Project Structure

```text
online-complaint-registration/
├── .gitignore                 # Ignored files (node_modules, .env, build artifacts)
├── README.md                  # Project overview and usage guide
├── backend/                   # Node.js & Express REST API
│   ├── controllers/           # Auth, complaint, and admin logic
│   ├── middleware/            # JWT auth, RBAC, rate limiting, error handling
│   ├── models/                # Mongoose schemas (User, Complaint, AuditLog)
│   ├── routes/                # API endpoint definitions
│   └── tests/                 # Automated system / API tests
├── frontend/                  # Client UI (Landing, Auth, User, Admin, Agent views)
└── server/                    # Additional server / entry scripts (if applicable)

## Roles & Workflows

### Roles & Permissions Matrix

| Capability | USER | AGENT | ADMIN |
| :--- | :---: | :---: | :---: |
| Register & Login | ✅ | ✅ | ✅ |
| Submit New Complaint | ✅ | ❌ | ❌ |
| View Own Complaints | ✅ | ❌ | ✅ |
| View All Complaints | ❌ | ❌ | ✅ |
| Assign Complaint to Agent | ❌ | ❌ | ✅ |
| View Assigned Complaints | ❌ | ✅ | ✅ |
| Update Complaint Status | ❌ | ✅ | ✅ |

### End-to-End Complaint Workflow

| Stage | Role | Action Performed | Result / Status |
| :--- | :--- | :--- | :--- |
| **1. Authentication** | All Roles | User/Agent/Admin registers or logs into the portal | Role-based dashboard access granted |
| **2. Registration** | USER | Submits a new complaint with title, category, and description | Complaint created with status **Pending** |
| **3. Assignment** | ADMIN | Reviews master complaint list and assigns ticket via Agent ID | Complaint mapped to assigned Agent |
| **4. Resolution** | AGENT | Views assigned queue and updates progress/remarks | Status updated to **In Progress** / **Resolved** |

End-to-End Complaint Flow
Landing & Auth: Users visit the portal, sign up, or log in.

Complaint Registration: Logged-in users (such as Rahul Sharma) submit complaints with title, category, and description.

Admin Assignment: Admins review all complaints on the Admin Dashboard and assign tickets to an agent using their Agent ID (e.g., 6b0d4ed57b127f766d09be48).

Agent Resolution: Assigned agents (such as Vikram Agent) view their assigned queue on the Agent Dashboard and update complaint status (such as "Login page not loading" to Resolved).

Core API Endpoints (Reference)
POST /api/auth/register — Register a new user account

POST /api/auth/login — Authenticate user and issue session/token

POST /api/complaints — Create a new complaint

GET /api/complaints — Fetch complaints based on role/scope

PUT /api/complaints/:id/assign — Assign an agent to a complaint (Admin)

PUT /api/complaints/:id/status — Update complaint status (Agent / Admin)

Getting Started (Local Setup)

1. Clone the Repository
Bash
git clone [https://github.com/ShwetaGaikwad13/online-complaint-registration.git](https://github.com/ShwetaGaikwad13/online-complaint-registration.git)
cd online-complaint-registration

2. Install Dependencies & Configure Environment
Install dependencies in your project folders and create a local .env file (do not commit .env to GitHub). Typical variables include:

Code snippet
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

3. Run the Application & Tests
Bash
npm install
npm start
Security & Reliability Highlights
Role-Based Access Control (RBAC) separating User, Agent, and Admin actions.

Password Hashing using bcryptjs.

Rate Limiting & Validation to protect authentication and input endpoints.

Audit Logging (AuditLog) and automated system test coverage.


---
