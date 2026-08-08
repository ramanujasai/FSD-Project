# Competitive Programming Problem Tracker

A complete, modern dashboard to manage and analyze competitive programming practice.

## Features

- **Problem Management**: Add, edit, and delete problems with rich metadata (Platform, Difficulty, Tags, Status, Language).
- **Dashboard**: Track overall progress, recent activity, and top tags.
- **Search & Filter**: Find specific problems easily using filters and sorting.
- **Statistics**: Visualize progress over time, platform distribution, and difficulty breakdown using Chart.js.
- **Random Problem**: Quickly pick a random unsolved problem to practice.
- **Modern UI/UX**: Responsive dark theme with a developer-focused interface.

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla), Chart.js
- **Backend**: Node.js, Express.js
- **Database**: SQLite3

## Prerequisites

- Node.js (v14 or higher recommended)
- npm (Node Package Manager)

## Setup Instructions

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <repository-url>
   cd cp-tracker
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Initialize the Database**:
   The database will automatically initialize when you start the server, creating a `problems.sqlite` file in the `backend/db/` directory.

4. **Start the Application**:
   ```bash
   npm start
   ```
   *Note: If `npm start` is not configured, run `node backend/server.js`*

5. **Access the Tracker**:
   Open your browser and navigate to: `http://localhost:3000`

## Development and Testing

- **Run Tests**: The project uses Jest and Supertest for backend endpoint testing.
  ```bash
  npm test
  ```

## Structure

- `/backend`: Node.js server, SQLite configuration, routes, controllers, and tests.
- `/frontend`: HTML, CSS (dark theme styling), and Vanilla JS for API communication and DOM updates.
