
# TodoFlow – Smart Task & Productivity Management

<p align="center">
  A modern task management application designed to help individuals and teams organize work, stay focused, and track productivity.
</p>

<p align="center">
  <a href="https://todoflow-app.netlify.app">🌐 Live Demo</a>
</p>

---

## 🚀 Overview

TodoFlow is a feature-rich productivity application built with React and TypeScript. It combines task management, Pomodoro-based focus sessions, team collaboration, and productivity analytics into one intuitive platform.

Whether you're managing personal tasks or coordinating team activities, TodoFlow helps you stay organized and focused.

## ✨ Features

### 📋 Task Management
- Create, edit, delete, and organize tasks.
- Set priorities: Low, Medium, and High.
- Add due dates, descriptions, and tags.
- Track task status: To Do, In Progress, and Completed.
- Drag-and-drop task reordering.
- Filter and sort tasks based on different criteria.

### 🎯 Focus Mode
- Built-in Pomodoro timer.
- Customizable focus sessions from 1–180 minutes.
- Automatically categorize tasks by priority and deadlines.
- Track focus sessions and productivity statistics.
- Monitor real-time session progress.

### 👥 Team Collaboration
- Manage team members and assign tasks.
- Track individual workloads and completion rates.
- Monitor team progress and performance.
- View team productivity insights.

### 📊 Analytics Dashboard
- Task completion statistics.
- Focus time and session analytics.
- Project progress tracking.
- Team performance metrics.
- Interactive charts for task distribution, completion rates, and productivity trends.

### 🎨 User Experience
- Clean, modern, responsive interface.
- Dark and light themes.
- Compact layout mode.
- Smooth animations and transitions.
- Customizable notifications and sound preferences.

### 💾 Data Management
- Automatic application state persistence.
- Export and restore application data.
- JSON backup containing tasks, projects, team members, and focus sessions.
- CSV export in a ZIP archive containing:
  - `tasks.csv`
  - `members.csv`
  - `projects.csv`
- Data validation and integrity checks.

## 🛠️ Tech Stack

- **Frontend:** React.js, TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Redux
- **UI:** Responsive components, interactive charts, drag-and-drop
- **Voice Integration:** ElevenLabs
- **Deployment:** Netlify

## 📸 Application Preview

Visit the live application to explore TodoFlow:

**[Open TodoFlow →](https://todoflow-app.netlify.app)**

## ⚙️ Getting Started

### Prerequisites
- Node.js
- npm

### Installation

1. Clone the repository:

   ```bash
   git clone <your-repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd todoflow
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

### Production Build

```bash
npm run build
```

## 📦 Deployment

TodoFlow is deployed on Netlify.

To deploy your own instance:

1. Connect your GitHub repository to Netlify.
2. Configure the build command as `npm run build`.
3. Set the publish directory to `dist`.
4. Trigger deployment.

Alternatively, use the Netlify CLI:

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

## 💡 Usage Tips

- Use Focus Mode with 25-minute sessions to maintain concentration.
- Prioritize critical and overdue tasks to stay on track.
- Assign tasks to team members to distribute workload.
- Review analytics to understand productivity trends.
- Export regular backups to protect your data.

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Submit a Pull Request.

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

<p align="center">
  Built with ❤️ to make productivity simpler.
</p>
