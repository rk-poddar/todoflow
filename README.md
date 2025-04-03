# TodoFlow

A task management application to help you organize and track your todos efficiently.

## Features

- Create, edit, and delete tasks
- Organize tasks by categories
- Track completion status
- User-friendly interface

## Getting Started

1. Clone this repository
2. Install dependencies
3. Run the application

## 🌟 Key Features

### 📋 Task Management
- Create, edit, and delete tasks
- Set task priorities (low, medium, high)
- Add due dates and tags
- Track task status (todo, in-progress, completed)
- Drag-and-drop task reordering
- Task filtering and sorting options

### 🎯 Focus Mode
- Pomodoro timer integration
- Customizable focus sessions (1-180 minutes)
- Task categorization:
  - Critical tasks (high priority + due today/overdue)
  - Important tasks (medium priority + due soon)
  - Next actions (upcoming tasks)
- Focus session tracking and statistics
- Real-time progress monitoring

### 👥 Team Collaboration
- Team member management
- Task assignment to team members
- Member performance tracking:
  - Task completion rates
  - Individual workload
  - Progress monitoring
- Team analytics and insights

### 📊 Analytics Dashboard
- Task completion statistics
- Focus time tracking
- Project progress visualization
- Team performance metrics
- Interactive charts and graphs:
  - Task distribution
  - Completion rates
  - Focus session analysis
  - Project timelines

### 📱 User Interface
- Modern, clean design
- Responsive layout
- Dark/Light mode support
- Compact mode for space efficiency
- Smooth animations and transitions
- Intuitive navigation

### 💾 Data Management
- Backup and restore functionality
- Multiple export formats:
  - JSON export with full data
  - CSV export (tasks, members, projects)
- Data validation and integrity checks
- Automatic state persistence

### ⚙️ Settings & Customization
- Appearance settings
  - Theme customization
  - Compact mode options
  - Animation toggles
- Notification preferences
- Sound notifications
- User preferences persistence

## 🔧 Technical Features

### Data Export Formats

#### JSON Export
- Complete data backup in a single file
- Includes:
  - Tasks with focus sessions
  - Team members
  - Projects
  - Export date and version

#### CSV Export (ZIP archive)
Contains three files:

1. **tasks.csv**
   - id, title, description
   - status (todo, in-progress, completed)
   - priority (low, medium, high)
   - dueDate, createdAt, updatedAt
   - tags, assignedTo, position
   - focusSessions count

2. **members.csv**
   - id, name, role
   - email, initials
   - taskCount, completionRate
   - createdAt

3. **projects.csv**
   - id, name, description
   - status (In Progress, On Hold, Completed)
   - completion percentage
   - startDate, endDate
   - createdAt, updatedAt
   - teamMembers

## 🚀 Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 💡 Usage Tips

### Focus Mode
- Use the Focus Mode for important tasks
- Start with 25-minute sessions (default Pomodoro)
- Track your focus time in the Analytics dashboard

### Team Management
- Assign tasks to team members
- Monitor team performance
- Use the collaboration features for better coordination

### Data Backup
- Regular backups recommended
- Choose between JSON (complete) or CSV (spreadsheet-friendly)
- Validate imported data before restoring

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## Netlify Deployment Instructions

### Method 1: Deploy from Netlify Dashboard (Easiest)

1. Create a Netlify account at [netlify.com](https://www.netlify.com/) if you don't have one already
2. Go to the Netlify dashboard
3. Click "Add new site" > "Import an existing project"
4. Connect to your Git provider (GitHub, GitLab, Bitbucket)
5. Select your repository
6. Configure build settings (these should be pre-filled from netlify.toml):
   - Build command: `npm run build`
   - Publish directory: `dist`
7. Click "Deploy site"

### Method 2: Deploy using Netlify CLI

1. Install Netlify CLI globally:
   ```bash
   npm install -g netlify-cli
   ```
2. Login to Netlify:
   ```bash
   netlify login
   ```
3. Initialize Netlify site configuration:
   ```bash
   netlify init
   ```
4. Follow the prompts to either create a new site or connect to an existing one
5. Deploy the site:
   ```bash
   netlify deploy --prod
   ```

### Method 3: Manual Deployment

1. Build the site:
   ```bash
   npm run build
   ```
2. Go to the Netlify dashboard
3. Drag and drop the `dist` folder to the sites section of the dashboard

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:8080](http://localhost:8080) to view it in the browser.
