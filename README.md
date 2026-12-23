# Assignment 2: Web Application Architecture with Express

## Personal Portfolio Management System

**Name:** Urazbek Bek
**Group:** SE-2512
**Course:** Server-Side Programming Fundamentals with Node.js

---

## Objective

The goal of this assignment is to build a backend REST API with Node.js and Express.js for managing personal
portfolio profiles. The main focus is on the **MVC architecture**, **modular routing** with `express.Router()`,
**controllers**, **models**, **custom middleware** and **centralized error handling**.
There is no frontend: every feature is available through HTTP endpoints and tested with Postman.

---

## How to Run

```bash
git clone https://github.com/orazbek-bek/portfolio-api.git
cd portfolio-api
npm install
npm start
```

The server starts on **http://localhost:3000**. Base URL of the API: `http://localhost:3000/api/profiles`

---

## Project Structure

```
portfolio-api/
├── controllers/
│   └── profileController.js   # handles requests, validates IDs, builds responses
├── middleware/
│   ├── logger.js              # logs every request (method, URL, status, time)
│   └── validateProfile.js     # validates required fields before POST / PUT
├── models/
│   └── profileModel.js        # stores profiles in an array, CRUD data functions
├── routes/
│   └── profileRoutes.js       # endpoints with express.Router()
├── screenshots/               # Postman screenshots for this report
├── .gitignore
├── app.js                     # server setup, middleware, routes, error handling
├── package.json
└── package-lock.json
```

---

## Step 1 – Create a Node.js project

I initialized the project with `npm init -y` and installed Express with `npm install express`.
In `package.json` I set `main` to `app.js` and added the `start` script.

![Step 1 – npm init and npm install express](screenshots/01-npm-init.png)

---

## Step 2 – Create an Express server

`app.js` creates the Express app, enables JSON parsing with `express.json()` and listens on **port 3000**.

```js
const app = express();
const PORT = 3000;

app.use(logger);          // custom request logger
app.use(express.json());  // parses JSON body into req.body
app.use('/api/profiles', profileRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```

![Step 2 – Server running on port 3000](screenshots/02-server-running.png)

---

## Step 3 – MVC architecture

The application is split into separate layers. `app.js` only configures the server; it contains no business logic.

| Layer | File | Responsibility |
|-------|------|----------------|
| **Model** | `models/profileModel.js` | Stores the data (JavaScript array) and provides `findAll`, `findById`, `create`, `update`, `remove` |
| **Controller** | `controllers/profileController.js` | Reads `req.params` / `req.body`, checks the ID, calls the model, sends the JSON response with the correct status code |
| **Routes** | `routes/profileRoutes.js` | Maps each HTTP method + path to a controller function |
| **Middleware** | `middleware/*.js` | Logging and input validation |

**Request flow:**

```
Request → logger → express.json() → profileRoutes → validateProfile (POST/PUT) → controller → model
                                                                                      ↓
Response ←──────────────── JSON (200 / 201)  or  error → centralized error handler (400 / 404 / 500)
```

---

## Step 4 – Modular routing

All profile endpoints are defined in a separate module `routes/profileRoutes.js` using `express.Router()`
and mounted in `app.js` under `/api/profiles`:

```js
// routes/profileRoutes.js
router.get('/', controller.getAllProfiles);
router.get('/:id', controller.getProfileById);
router.post('/', validateProfile, controller.createProfile);
router.put('/:id', validateProfile, controller.updateProfile);
router.delete('/:id', controller.deleteProfile);

// app.js
app.use('/api/profiles', profileRoutes);
```

Because the router is mounted on `/api/profiles`, the path `'/'` inside the router means `/api/profiles`
and `'/:id'` means `/api/profiles/:id`.

---

## Step 5 – Profile management (CRUD)

Each profile contains **id**, **name**, **email**, **title** (professional title), **bio** and an optional
**skills** array. The model starts with two sample profiles; new IDs are generated automatically.

### API documentation

| Method | Endpoint | Description | Success | Errors |
|--------|----------|-------------|---------|--------|
| GET | `/api/profiles` | Retrieve all profiles | 200 | – |
| GET | `/api/profiles/:id` | Retrieve a specific profile | 200 | 400, 404 |
| POST | `/api/profiles` | Create a new profile | 201 | 400 |
| PUT | `/api/profiles/:id` | Update an existing profile | 200 | 400, 404 |
| DELETE | `/api/profiles/:id` | Delete a profile | 200 | 400, 404 |

**Request body for POST and PUT** (`Content-Type: application/json`):

```json
{
  "name": "Bek Urazbek",
  "email": "bek@example.com",
  "title": "Software Engineering Student",
  "bio": "Second-year SE student at AITU.",
  "skills": ["JavaScript", "Node.js"]
}
```

`name`, `email`, `title` and `bio` are required non-empty strings, `email` must have a valid format,
`skills` is optional but must be an array of strings.

**Example success response (POST, 201 Created):**

```json
{
  "message": "Profile created successfully",
  "data": {
    "id": 3,
    "name": "Bek Urazbek",
    "email": "bek@example.com",
    "title": "Software Engineering Student",
    "bio": "Second-year SE student at AITU.",
    "skills": ["JavaScript", "Node.js"]
  }
}
```

### GET /api/profiles – retrieve all profiles (200)
![GET all profiles](screenshots/03-get-all.png)

### GET /api/profiles/:id – retrieve one profile (200)
![GET profile by id](screenshots/04-get-by-id.png)

### POST /api/profiles – create a profile (201)
![POST create profile](screenshots/05-post-create.png)

### PUT /api/profiles/:id – update a profile (200)
![PUT update profile](screenshots/06-put-update.png)

### DELETE /api/profiles/:id – delete a profile (200)
![DELETE profile](screenshots/07-delete.png)

---

## Step 6 – Middleware and error handling

### Custom middleware

- **`logger`** (`middleware/logger.js`) – application-level middleware registered first in `app.js`.
  It logs the method, URL, status code and response time of every request.
- **`validateProfile`** (`middleware/validateProfile.js`) – route-level middleware used only on POST and PUT.
  It checks the required fields **before** the controller runs. If something is wrong, it passes an error
  with status 400 and a list of problems to `next(err)`; otherwise it calls `next()`.

### Centralized error handling

All errors are sent to **one** error-handling middleware in `app.js` (4 arguments: `err, req, res, next`),
so every error response has the same JSON format:

```json
{ "status": 404, "message": "Profile with ID 99 not found" }
```

| Situation | Status | Where it is detected |
|-----------|--------|----------------------|
| Missing / invalid fields | **400** | `validateProfile` middleware |
| ID is not a positive integer (e.g. `/api/profiles/abc`) | **400** | controller (`parseId`) |
| Malformed JSON body | **400** | `express.json()` → error handler |
| Profile does not exist | **404** | controller |
| Unknown route | **404** | 404 middleware in `app.js` |
| Unexpected error (exception) | **500** | error handler – details are logged, the client gets a generic message |

### POST with invalid data (400 Bad Request)
![Validation error 400](screenshots/08-post-validation-400.png)

### GET a nonexistent profile (404 Not Found)
![Profile not found 404](screenshots/09-get-not-found-404.png)

### Unknown route (404 Not Found)
![Unknown route 404](screenshots/10-unknown-route-404.png)

### Malformed JSON (400 Bad Request)
![Malformed JSON 400](screenshots/11-malformed-json-400.png)

### Invalid ID (400 Bad Request)
![Invalid id 400](screenshots/12-invalid-id-400.png)

### Request logger output
![Logger output in the terminal](screenshots/13-logger.png)

---

## Step 7 – Testing with Postman

I created a Postman collection with all requests and tested every endpoint with both valid and invalid data.
For each request I checked the status code and the JSON response. The screenshots in Step 5 and Step 6 show
each request in Postman together with the response from the server.

| # | Request | Expected | Result |
|---|---------|----------|--------|
| 1 | GET `/api/profiles` | 200, list of profiles | ✅ |
| 2 | GET `/api/profiles/1` | 200, one profile | ✅ |
| 3 | POST `/api/profiles` (valid body) | 201, created profile | ✅ |
| 4 | PUT `/api/profiles/3` (valid body) | 200, updated profile | ✅ |
| 5 | DELETE `/api/profiles/2` | 200, deleted profile | ✅ |
| 6 | POST with empty name and wrong email | 400, list of errors | ✅ |
| 7 | GET `/api/profiles/99` | 404 | ✅ |
| 8 | GET `/api/unknown` | 404 | ✅ |
| 9 | POST with broken JSON | 400 | ✅ |
| 10 | GET `/api/profiles/abc` | 400 | ✅ |
| 11 | DELETE `/api/profiles/2` again | 404 | ✅ |

---

## Summary

In this assignment I built a REST API for a personal portfolio system with Express.js. I organized the code with
the **MVC pattern**: the model manages the data, the controller handles requests and responses, and the routes
connect URLs to controller functions through `express.Router()`. This separation keeps `app.js` small and makes
each part easy to read, change and test.

I implemented full CRUD for profiles with the correct HTTP methods and status codes (200, 201, 400, 404, 500).
I wrote two custom middleware functions: a request logger and a validation middleware that checks the data
before creating or updating a profile. All errors go through one centralized error handler, so the API always
returns clear JSON error messages. I learned how middleware order works (the logger runs first, the 404 handler
and the error handler run last) and how `next(err)` passes an error to the error handler.
Finally, I tested all valid and invalid requests in Postman and checked every status code. A limitation of the project is that data is kept in
memory, so it resets when the server restarts; a database such as MongoDB would solve this.
