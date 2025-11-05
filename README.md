# Poker Game Tracker

A web application for tracking poker games among friends, built with TypeScript, Node.js, and Angular.

## Features

- Track active poker games
- Manage players with aliases and payment methods
- Calculate winnings based on configurable payment rules
- Game history and reporting
- RESTful API backend
- JSON-based flat file storage

## Tech Stack

- **Frontend**: Angular with TypeScript
- **Backend**: Node.js with Express and TypeScript
- **Storage**: JSON flat files

## Setup

### Prerequisites
- Node.js (v18 or higher)
- npm

### Installation

1. Install root dependencies:
```bash
npm install
```

2. Install backend dependencies:
```bash
cd backend && npm install
```

3. Install frontend dependencies:
```bash
cd frontend && npm install
```

## Running the Application

### Development Mode

1. Start the backend server:
```bash
npm run start:backend
```
The backend will run on http://localhost:3000

2. Start the frontend (in a new terminal):
```bash
npm run start:frontend
```
The frontend will run on http://localhost:4200

### Build for Production

1. Build backend:
```bash
npm run build:backend
```

2. Build frontend:
```bash
npm run build:frontend
```

## Project Structure

```
poker-game-tracker/
├── backend/          # Node.js/Express backend
├── frontend/         # Angular frontend
└── shared/           # Shared TypeScript models (if needed)
```

## API Endpoints

The backend provides RESTful APIs for:
- Games (CRUD operations)
- Players (CRUD operations)
- Game actions (add player, mark winnings, finalize payments, etc.)
- Reports (game history, player totals, date ranges)

