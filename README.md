# Calm Focus

Build a minimalist mobile-first student productivity app prototype for university students.

Goal:
Help students manage their daily tasks and notes in one calm, simple place.

Design rules:
- Minimalist, clean UI
- Very few screens
- Easy navigation
- No animations or complex logic
- Lightweight and fast

Screens:

1. Home (Today)
- Show today’s date
- List today’s tasks
- Show next upcoming reminder
- Button to open pack-up checklist
- Quick actions: Add Task, Add Note

2. Tasks
- Simple task list
- Each task has: title, category (study/class/personal), optional time
- Mark tasks complete
- Simple add/edit flow

3. Pack-Up Checklist
- Daily checklist of items
- Toggle items on/off
- Simple list view

4. Notes
- Text-only notes
- Organized by subject
- Clean distraction-free editor

Navigation:
- Bottom navigation with 3 tabs: Today, Tasks, Notes
- Pack-up checklist opens from Home

Development constraints:
- Keep data models simple
- Reusable components
- Easy to extend later

Scope:
This is a functional prototype only.
No AI features.
No advanced settings.

The app should feel calm, student-friendly, and easy to use daily.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://studenshiorunwithfocus.lovable.app

## Build with Lovable


- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
