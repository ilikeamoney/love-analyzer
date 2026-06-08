# Love Signal Analyzer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a React Native app with a Node.js/MySQL backend that uses LLM to analyze romantic interest in chat conversations, providing 2D visualizations and creative AI insights.

**Architecture:** MVC pattern for the backend; React Native (Expo) for the frontend. Gemini API is used for both OCR (Vision) and text analysis.

**Tech Stack:** React Native (Expo, TypeScript), Node.js (Express), MySQL, Gemini API, bcrypt, react-native-svg-charts.

---

## Phase 1: Environment & Backend Setup

### Task 1: Initialize Project Structure & Database

**Files:**
- Create: `love-analyzer/backend/package.json`
- Create: `love-analyzer/backend/.env`
- Create: `love-analyzer/database/schema.sql`

- [ ] **Step 1: Initialize backend package.json**
```json
{
  "name": "love-analyzer-backend",
  "version": "1.0.0",
  "main": "server.js",
  "dependencies": {
    "express": "^4.18.2",
    "mysql2": "^3.6.0",
    "dotenv": "^16.3.1",
    "bcrypt": "^5.1.1",
    "@google/generative-ai": "^0.1.0",
    "cors": "^2.8.5"
  }
}
```
- [ ] **Step 2: Create MySQL Schema**
```sql
CREATE DATABASE IF NOT EXISTS love_analyzer;
USE love_analyzer;

CREATE TABLE IF NOT EXISTS member (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id VARCHAR(50) UNIQUE NOT NULL,
  member_pw VARCHAR(255) NOT NULL,
  member_gen ENUM('M', 'F') NOT NULL,
  partner_gen ENUM('M', 'F') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS context (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id INT,
  communication TEXT NOT NULL,
  analysis_result JSON,
  total_score FLOAT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES member(id)
);
```
- [ ] **Step 3: Commit**
```bash
git add love-analyzer/backend/package.json love-analyzer/database/schema.sql
git commit -m "chore: initial backend setup and database schema"
```

### Task 2: Implement User Authentication (MVC)

**Files:**
- Create: `love-analyzer/backend/src/models/User.js`
- Create: `love-analyzer/backend/src/controllers/authController.js`
- Create: `love-analyzer/backend/server.js`

- [ ] **Step 1: Implement User Model for DB interaction**
- [ ] **Step 2: Implement Register/Login logic with bcrypt hashing**
- [ ] **Step 3: Setup Express server and routes**
- [ ] **Step 4: Commit**
```bash
git add love-analyzer/backend/src/ love-analyzer/backend/server.js
git commit -m "feat: user authentication with password hashing"
```

---

## Phase 2: AI Analysis Logic

### Task 3: Implement Gemini API Integration & Prompt Engineering

**Files:**
- Create: `love-analyzer/backend/src/services/aiService.js`

- [ ] **Step 1: Create AI service to interact with Gemini**
- [ ] **Step 2: Design prompt to return JSON with weight, courage, reasoning, and creative metrics**
- [ ] **Step 3: Implement Refinement Logic: Retrieve top 5 weighted past messages from context table as Few-Shot examples**
- [ ] **Step 4: Commit**
```bash
git add love-analyzer/backend/src/services/aiService.js
git commit -m "feat: gemini ai service with historical data refinement"
```

---

## Phase 3: Frontend (React Native)

### Task 4: Initialize Expo App & UI Theme

**Files:**
- Create: `love-analyzer/frontend/App.tsx`
- Create: `love-analyzer/frontend/src/styles/theme.ts`

- [ ] **Step 1: Setup basic Expo project structure**
- [ ] **Step 2: Define Pink & White theme constants**
- [ ] **Step 3: Commit**
```bash
git add love-analyzer/frontend/
git commit -m "chore: initialize frontend expo project"
```

### Task 5: 2D Point Distribution Graph & Result UI

**Files:**
- Create: `love-analyzer/frontend/src/components/AnalysisGraph.tsx`
- Create: `love-analyzer/frontend/src/screens/ResultScreen.tsx`

- [ ] **Step 1: Implement SVG-based 2D scatter plot**
- [ ] **Step 2: Add click interaction for points to show detailed modals**
- [ ] **Step 3: Implement creative UI components (Meter, Cloud)**
- [ ] **Step 4: Commit**
```bash
git add love-analyzer/frontend/src/components/ love-analyzer/frontend/src/screens/
git commit -m "feat: 2d graph and creative analysis UI"
```
