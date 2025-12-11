# PXschedule

![PXschedule Preview](./images/PXschedule.png)

This contains everything you need to run your app locally.

## Features

- **Dashboard View** - View all your routines and track daily progress at a glance
- **Weekly Progress Tracking** - Monitor your routine completion across the entire week with visual statistics
- **AI-Powered Routine Planning** - Generate personalized routine plans using Google Gemini AI based on your goals
- **Manual Routine Creation** - Create custom routines with full control over details, timing, and frequency
- **Built-in Timer** - Start a timer directly from any routine to track duration
- **Flexible Scheduling** - Assign routines to specific days of the week and times of day (morning, afternoon, evening, etc.)
- **Routine Management** - Edit, delete, and customize existing routines
- **Dark Mode Support** - Toggle between light and dark themes with automatic system preference detection
- **Local Data Persistence** - All routines and preferences are saved locally in your browser
- **Routine Categories** - Organize routines with icons and categories for better organization

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
