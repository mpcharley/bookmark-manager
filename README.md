# 📑 Bookmark Reorganizer

A modern, interactive bookmark manager and HTML reorganizer built with **Next.js 16**, **React 19**, and **Zustand**. 

This application provides a powerful interface to import standard browser bookmark exports, clean them up, group them, and even use AI to categorize them before exporting a perfectly structured HTML file back to your browser.

## ✨ Key Features

- **📥 Import & Export**: Seamlessly parse standard Netscape Bookmark HTML files (exported from Chrome, Firefox, Brave, etc.) and export them back with a clean structure and preserved metadata (dates, icons).
- **🗂️ 3-Column UI**: A highly interactive Master-Detail-Inspector layout. Navigate through folders, view their contents, and easily manage which folders a bookmark belongs to.
- **🤖 AI-Powered Sorting**: Extract all unique domains from your bookmarks, generate a prompt for an LLM (ChatGPT, Claude, etc.), and paste the resulting JSON back to instantly categorize your bookmarks into logical folders (Email, Social, Work, etc.).
- **🌐 Group by Domain**: Instantly reorganize your entire collection by grouping all links into folders based on their root domains.
- **🔄 Smart Synchronization**: Keep your original folder structure while using a temporary "Sites" folder as a staging area to filter out unwanted links.
- **🌗 Theme Support**: Built-in Dark and Light mode synced with your system preferences using `next-themes`.
- **🌍 Internationalization**: Fully localized interface supporting English, Russian, and German (powered by `i18next`).
- **📱 Mobile-First UX**: Fully responsive design with intuitive mobile navigation, bottom sheets, and scroll-position restoration.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **UI Library**: [React 19](https://react.dev/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) (with DevTools)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Components**: [shadcn/ui](https://ui.shadcn.com/) (Base UI primitives)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Localization**: [react-i18next](https://react.i18next.com/)
- **Theming**: [next-themes](https://github.com/pacocoursey/next-themes)

## 🚀 Getting Started

### Prerequisites

Ensure you have Node.js (v20 or higher) and `yarn` installed.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/bookmark-reorganizer.git
   cd bookmark-reorganizer
2. Install dependencies:
   ```bash
   yarn install
3. Run the development server:
   ```bash 
   yarn dev