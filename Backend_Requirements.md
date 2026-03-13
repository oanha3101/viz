# Back-end API Specification for GNN VIZ Platform

This document outlines the required API endpoints and database schema based on the provided frontend code, specifically `src/services/authService.js` and `src/data/db.js`. The `src/services/api.js` file indicates that a real backend API is intended but currently uses an in-memory database for all operations. Therefore, the "API endpoints" below represent the functional requirements for a backend service to support the frontend's current data interactions.

## 1. API Endpoints

The frontend interacts with the data through a set of functions that simulate API calls. These functions can be grouped into logical API endpoints.

### 1.1. Authentication & User Management

**Base Path:** `/api/auth` (conceptual)

| Endpoint | Method | Description | Request Body | Response Body |
|---|---|---|---|---|
| `/login` | `POST` | Authenticates a user. | `{ usernameOrEmail: string, password: string }` | `{ success: boolean, user?: User, error?: string }` |
| `/logout` | `POST` | Logs out the current user. | `(None)` | `{ success: boolean }` |
| `/register` | `POST` | Registers a new user. | `{ username: string, email: string, password: string, confirmPassword: string, firstName?: string, lastName?: string, gender?: string, dateOfBirth?: string, city?: string, institution?: string, bio?: string }` | `{ success: boolean, user?: User, error?: string }` |
| `/current-user` | `GET` | Retrieves information about the currently logged-in user. | `(None)` | `{ user?: User | null }` |
| `/is-authenticated` | `GET` | Checks if a user is authenticated. | `(None)` | `{ isAuthenticated: boolean }` |
| `/is-admin` | `GET` | Checks if the current user has admin privileges. | `(None)` | `{ isAdmin: boolean }` |
| `/profile` | `PUT` | Updates the current user's profile. | `{ firstName?: string, lastName?: string, gender?: string, dateOfBirth?: string, city?: string, institution?: string, bio?: string, avatarUrl?: string }` | `{ success: boolean, user?: User, error?: string }` |
| `/change-password` | `PUT` | Changes the current user's password. | `{ currentPassword: string, newPassword: string }` | `{ success: boolean, error?: string }` |

### 1.2. Project Management

**Base Path:** `/api/projects` (conceptual)

| Endpoint | Method | Description | Query Parameters | Request Body | Response Body |
|---|---|---|---|---|---|
| `/` | `GET` | Retrieves a list of projects, with optional filters. | `userId?: string, isPublic?: boolean, status?: string, taskId?: string, modelId?: string` | `(None)` | `Array<Project>` |
| `/:id` | `GET` | Retrieves a single project by ID. | `(None)` | `(None)` | `Project | null` |
| `/user/:userId` | `GET` | Retrieves all projects belonging to a specific user. | `(None)` | `(None)` | `Array<Project>` |
| `/public` | `GET` | Retrieves all public projects. | `(None)` | `(None)` | `Array<Project>` |
| `/` | `POST` | Creates a new project. | `(None)` | `{ userId: string, name: string, description?: string, taskId?: string, modelId?: string, isPublic?: boolean, nodes?: number, edges?: number, features?: number, classes?: number, tags?: Array<string> }` | `Project` |
| `/:id` | `PUT` | Updates an existing project. | `(None)` | `{ name?: string, description?: string, taskId?: string, modelId?: string, status?: string, isPublic?: boolean, nodes?: number, edges?: number, features?: number, classes?: number, accuracy?: number, loss?: number, f1Score?: number, trainingTime?: string, epochs?: number, learningRate?: number, hiddenDim?: number, completedAt?: string, tags?: Array<string>, stars?: number, downloads?: number }` | `Project | null` |
| `/:id` | `DELETE` | Deletes a project and its associated experiments and notifications. | `(None)` | `(None)` | `{ success: boolean }` |
| `/:id/star` | `POST` | Stars a project. | `(None)` | `{ userId: string }` | `Project | null` |
| `/:id/download` | `POST` | Increments the download count for a project. | `(None)` | `(None)` | `Project | null` |

### 1.3. Experiment Management

**Base Path:** `/api/experiments` (conceptual)

| Endpoint | Method | Description | Query Parameters | Request Body | Response Body |
|---|---|---|---|---|---|
| `/` | `GET` | Retrieves a list of experiments, with optional filters. | `projectId?: string, userId?: string, status?: string` | `(None)` | `Array<Experiment>` |
| `/:id` | `GET` | Retrieves a single experiment by ID. | `(None)` | `(None)` | `Experiment | null` |
| `/project/:projectId` | `GET` | Retrieves all experiments belonging to a specific project. | `(None)` | `(None)` | `Array<Experiment>` |
| `/user/:userId` | `GET` | Retrieves all experiments belonging to a specific user. | `(None)` | `(None)` | `Array<Experiment>` |
| `/` | `POST` | Creates a new experiment. | `(None)` | `{ projectId: string, userId: string, name: string, description?: string, modelId: string, taskId: string, hyperparameters?: object, epochs?: number }` | `Experiment` |
| `/:id` | `PUT` | Updates an existing experiment. | `(None)` | `{ name?: string, description?: string, hyperparameters?: object, accuracy?: number, loss?: number, f1Score?: number, precision?: number, recall?: number, epochs?: number, trainingTime?: string, status?: string, completedAt?: string }` | `Experiment | null` |

### 1.4. Notification Management

**Base Path:** `/api/notifications` (conceptual)

| Endpoint | Method | Description | Query Parameters | Request Body | Response Body |
|---|---|---|---|---|---|
| `/user/:userId` | `GET` | Retrieves all notifications for a specific user, sorted by creation date (descending). | `(None)` | `(None)` | `Array<Notification>` |
| `/user/:userId/unread` | `GET` | Retrieves unread notifications for a specific user. | `(None)` | `(None)` | `Array<Notification>` |
| `/:id` | `GET` | Retrieves a single notification by ID. | `(None)` | `(None)` | `Notification | null` |
| `/` | `POST` | Creates a new notification. | `(None)` | `{ userId: string, type: string, title: string, message: string, fullContent?: string, relatedProjectId?: string, relatedExperimentId?: string }` | `Notification` |
| `/:id/read` | `PUT` | Marks a specific notification as read. | `(None)` | `(None)` | `Notification | null` |
| `/user/:userId/read-all` | `PUT` | Marks all notifications for a user as read. | `(None)` | `(None)` | `{ success: boolean }` |

### 1.5. Access Control

**Base Path:** `/api/access` (conceptual)

| Endpoint | Method | Description | Query Parameters | Request Body | Response Body |
|---|---|---|---|---|---|
| `/can-access` | `GET` | Checks if a user has permission to access a specific resource. | `userId: string, resourceType: string, resourceId: string, action?: string` | `(None)` | `{ canAccess: boolean }` |

## 2. Database Schema

The following schema is derived from the `INITIAL_USERS`, `INITIAL_PROJECTS`, `INITIAL_EXPERIMENTS`, and `INITIAL_NOTIFICATIONS` objects in `src/data/db.js`.

### 2.1. User Table

| Field | Type | Description | Constraints |
|---|---|---|---|
| `id` | `string` | Unique identifier for the user. | Primary Key |
| `username` | `string` | User's chosen username. | Unique, Required |
| `email` | `string` | User's email address. | Unique, Required |
| `password` | `string` | User's password (should be hashed in a real system). | Required, Min Length 6 |
| `role` | `string` | User's role (e.g., 'admin', 'user'). | Required, Default: 'user' |
| `displayName` | `string` | User's display name. | |
| `firstName` | `string` | User's first name. | |
| `lastName` | `string` | User's last name. | |
| `gender` | `string` | User's gender. | |
| `dateOfBirth` | `string` | User's date of birth (ISO string). | |
| `city` | `string` | User's city. | |
| `institution` | `string` | User's institution. | |
| `bio` | `string` | User's biography. | |
| `avatarUrl` | `string` | URL to the user's avatar image. | |
| `createdAt` | `string` | Timestamp of user creation (ISO string). | Required |
| `lastLoginAt` | `string` | Timestamp of last login (ISO string). | |
| `isActive` | `boolean` | Indicates if the user account is active. | Default: true |
| `stats` | `object` | User statistics. | |
| `stats.projects` | `number` | Number of projects created by the user. | Default: 0 |
| `stats.experiments` | `number` | Number of experiments run by the user. | Default: 0 |
| `stats.stars` | `number` | Total stars received on user's projects. | Default: 0 |

### 2.2. Project Table

| Field | Type | Description | Constraints |
|---|---|---|---|
| `id` | `string` | Unique identifier for the project. | Primary Key |
| `userId` | `string` | ID of the user who owns the project. | Foreign Key (references User.id), Required |
| `name` | `string` | Name of the project. | Required |
| `description` | `string` | Detailed description of the project. | |
| `taskId` | `string` | Identifier for the machine learning task (e.g., 'node_classification'). | |
| `modelId` | `string` | Identifier for the GNN model used (e.g., 'GCN'). | |
| `status` | `string` | Current status of the project (e.g., 'Bản nháp', 'Đang huấn luyện', 'Hoàn thành', 'Thất bại', 'Tạm dừng'). | Default: 'Bản nháp' |
| `isPublic` | `boolean` | Indicates if the project is publicly visible. | Default: false |
| `nodes` | `number` | Number of nodes in the graph dataset. | |
| `edges` | `number` | Number of edges in the graph dataset. | |
| `features` | `number` | Number of features per node. | |
| `classes` | `number` | Number of classes for classification tasks. | |
| `accuracy` | `number` | Achieved accuracy of the model. | |
| `loss` | `number` | Final loss value of the model. | |
| `f1Score` | `number` | F1-score of the model. | |
| `trainingTime` | `string` | Total training time. | |
| `epochs` | `number` | Number of training epochs. | |
| `learningRate` | `number` | Learning rate used during training. | |
| `hiddenDim` | `number` | Dimension of the hidden layers. | |
| `createdAt` | `string` | Timestamp of project creation (ISO string). | Required |
| `updatedAt` | `string` | Timestamp of last update (ISO string). | Required |
| `completedAt` | `string` | Timestamp when the project was completed (ISO string). | |
| `tags` | `Array<string>` | List of tags associated with the project. | |
| `stars` | `number` | Number of stars/likes the project has received. | Default: 0 |
| `downloads` | `number` | Number of times the project has been downloaded. | Default: 0 |

### 2.3. Experiment Table

| Field | Type | Description | Constraints |
|---|---|---|---|
| `id` | `string` | Unique identifier for the experiment. | Primary Key |
| `projectId` | `string` | ID of the project this experiment belongs to. | Foreign Key (references Project.id), Required |
| `userId` | `string` | ID of the user who ran the experiment. | Foreign Key (references User.id), Required |
| `name` | `string` | Name of the experiment. | Required |
| `description` | `string` | Description of the experiment. | |
| `modelId` | `string` | Identifier for the GNN model used. | Required |
| `taskId` | `string` | Identifier for the machine learning task. | Required |
| `hyperparameters` | `object` | JSON object storing hyperparameters used. | |
| `accuracy` | `number` | Achieved accuracy of the model in this experiment. | |
| `loss` | `number` | Final loss value of the model in this experiment. | |
| `f1Score` | `number` | F1-score of the model in this experiment. | |
| `precision` | `number` | Precision of the model in this experiment. | |
| `recall` | `number` | Recall of the model in this experiment. | |
| `epochs` | `number` | Number of training epochs for this experiment. | |
| `trainingTime` | `string` | Total training time for this experiment. | |
| `status` | `string` | Current status of the experiment (e.g., 'pending', 'running', 'completed'). | Default: 'pending' |
| `createdAt` | `string` | Timestamp of experiment creation (ISO string). | Required |
| `completedAt` | `string` | Timestamp when the experiment was completed (ISO string). | |

### 2.4. Notification Table

| Field | Type | Description | Constraints |
|---|---|---|---|
| `id` | `string` | Unique identifier for the notification. | Primary Key |
| `userId` | `string` | ID of the user to whom the notification is sent. | Foreign Key (references User.id), Required |
| `type` | `string` | Type of notification (e.g., 'success', 'info', 'warning', 'error'). | Required |
| `title` | `string` | Title of the notification. | Required |
| `message` | `string` | Short message content of the notification. | Required |
| `fullContent` | `string` | Full content of the notification. | |
| `relatedProjectId` | `string` | ID of a related project, if any. | Foreign Key (references Project.id) |
| `relatedExperimentId` | `string` | ID of a related experiment, if any. | Foreign Key (references Experiment.id) |
| `isRead` | `boolean` | Indicates if the notification has been read. | Default: false |
| `createdAt` | `string` | Timestamp of notification creation (ISO string). | Required |

### 2.5. Lookup Tables (Static Data)

These are static data sets used for reference and filtering in the frontend. A backend would likely expose these via dedicated endpoints or include them in other API responses.

#### TASKS

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique identifier for the task (e.g., 'node_classification'). |
| `name` | `string` | Display name of the task. |
| `description` | `string` | Description of the task. |

#### MODELS

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique identifier for the model (e.g., 'GCN'). |
| `name` | `string` | Short name of the model. |
| `fullName` | `string` | Full name of the model. |
| `description` | `string` | Description of the model. |

#### CITIES

A simple list of strings representing city names.

## 3. Relationships

*   **User to Project:** One-to-Many (One user can have many projects). `Project.userId` references `User.id`.
*   **Project to Experiment:** One-to-Many (One project can have many experiments). `Experiment.projectId` references `Project.id`.
*   **User to Experiment:** One-to-Many (One user can run many experiments). `Experiment.userId` references `User.id`.
*   **User to Notification:** One-to-Many (One user can receive many notifications). `Notification.userId` references `User.id`.
*   **Notification to Project:** Many-to-One (Many notifications can relate to one project). `Notification.relatedProjectId` references `Project.id`.
*   **Notification to Experiment:** Many-to-One (Many notifications can relate to one experiment). `Notification.relatedExperimentId` references `Experiment.id`.

## 4. Considerations for a Real Backend

*   **Authentication:** Implement JWT (JSON Web Tokens) or similar for secure session management.
*   **Password Hashing:** Store user passwords as securely hashed values (e.g., bcrypt) instead of plain text.
*   **Input Validation:** Robust server-side validation for all incoming data.
*   **Error Handling:** Consistent and informative error responses.
*   **Database Integration:** Replace the in-memory `db.js` with a persistent database (e.g., PostgreSQL, MongoDB) and an ORM/ODM.
*   **File Uploads:** Implement proper file upload handling for graph data, model weights, and potentially user avatars.
*   **Real-time Updates:** For training status and notifications, consider WebSockets.
*   **Scalability:** Design for horizontal scaling if the platform is expected to handle many users and complex GNN training tasks.
*   **Security:** Implement measures against common web vulnerabilities (XSS, CSRF, SQL Injection, etc.).
*   **API Versioning:** Consider API versioning (e.g., `/api/v1/projects`) for future changes.
*   **Logging and Monitoring:** Implement logging for debugging and monitoring for performance and errors.