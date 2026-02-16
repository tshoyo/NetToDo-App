# NetToDo Frontend

A modern, fluid, and intuitive task management interface built with React. NetToDo offers advanced organizational features like task nesting and a rich drag-and-drop experience.

## Tech Stack

- **Framework**: React 18 with [React Router](https://reactrouter.com/) (Vite)
- **Styling**: Tailwind CSS for a premium, responsive UI
- **State Management**:
  - **Server State**: [TanStack Query (React Query)](https://tanstack.com/query/latest) for robust data fetching and caching.
  - **Local State**: [Zustand](https://github.com/pmndrs/zustand) for lightweight global state (Auth, Theme, Selection).
- **Icons**: [Lucide React](https://lucide.dev/)
- **Drag & Drop**: [@dnd-kit](https://dndkit.com/) for complex nested reordering.
- **Utilities**: `date-fns` for date formatting, `axios` for API communication.

## Key Features

- **Infinite Task Nesting**: Create subtasks within subtasks with no hard-coded depth limits.
- **Advanced Drag & Drop**:
  - Reorder tasks within a list.
  - Reparent tasks by changing their indentation level.
  - **Auto-Expansion**: Hover over a collapsed task while dragging to auto-expand its subtask list.
- **Global Task Sidebar**: Access detailed task information including descriptions (Markdown supported), attachments, and subtask management from anywhere.
- **Soft Delete (Trash)**: Safely delete tasks and lists, with the ability to restore or permanently destroy them.
- **Responsive Design**: Premium dark-mode first design with glassmorphism and smooth transitions.
- **Dynamic Meta**: Automatic browser tab title updates for better navigation.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)

### Environment Setup

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:5226/api
```

### Installation & Running

1. **Clone the repository**.
2. **Navigate to the frontend directory**:
   ```bash
   cd NetToDo-App
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Start the development server**:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5173`.

## Testing

The project uses [Vitest](https://vitest.dev/) with [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) for unit and component tests.

### Running Tests

```bash
# Run all tests once
npx vitest run --config vitest.config.ts

# Run tests in watch mode (re-runs on file changes)
npx vitest --config vitest.config.ts
```

## Running with Docker

A `Dockerfile` is included for containerized deployment.

### Build the Image

```bash
docker build -t nettodo-app .
```

### Run the Container

```bash
docker run -p 3000:3000 \
  -e VITE_API_BASE_URL=http://your-backend-host/api \
  nettodo-app
```

The app will be available at `http://localhost:3000`.

### Docker Compose (Full Stack)

To run both the frontend and backend together, create a `docker-compose.yml` at the root of the project:

```yaml
version: "3.8"
services:
  backend:
    build: ./NetToDo
    ports:
      - "5226:5226"
    environment:
      - ASPNETCORE_URLS=http://+:5226

  frontend:
    build: ./NetToDo-App
    ports:
      - "3000:3000"
    environment:
      - VITE_API_BASE_URL=http://backend:5226/api
    depends_on:
      - backend
```

Then run:

```bash
docker-compose up --build
```

## Deferred Improvements (Cut for Time)

- **Advanced Filtering & Search**: Search and tag-based filtering across all lists.
- **Keyboard Shortcuts**: Power-user shortcuts for task creation and navigation.
- **Task Notifications**: Local or browser-based reminders for due dates.
- **Bulk Actions**: Select multiple tasks for batch moving, deleting, or completion.
- **Multi User**: Share lists with other users and allow real-time collaboration.
