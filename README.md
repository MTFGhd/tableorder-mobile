# Restorant-Order Mobile (BrutalTouch UI)

This is the frontend mobile application layer for the **Restorant-Order** microservices platform, built using **React Native** and **Expo**. It implements a custom **Playful Neo-Brutalist** design system called **BrutalTouch UI**, designed to provide a highly responsive, modern, and engaging user experience for restaurant staff.

## 🚀 Tech Stack

- **Framework:** React Native + Expo (`v54.0.35`) & Expo Router (`v6`)
- **State Management:** Zustand (`v5`)
- **Networking:** Axios (`v1.16.1`)
- **Icons:** Lucide React Native (`v1.16.0`)
- **Typography:** Space Grotesk, Plus Jakarta Sans, JetBrains Mono

## 🎨 BrutalTouch UI

The app features a **Playful Neo-Brutalist** design system, defined by:
- **Raw Geometry:** High-contrast borders, solid un-blurred drop shadows, and deliberate asymmetry.
- **Bold Typography:** Mixed utilitarian fonts (Space Grotesk for headings, JetBrains Mono for data/stats).
- **Vibrant Colors:** An energetic palette (Ink Black, Canvas Light, Accent Orange/Pink/Blue/Yellow/Green).
- **Interactive Micro-animations:** Components actively respond to user interaction (e.g., buttons depress visually into their shadows).

*(See `DESIGN.md` in the root workspace for the complete design specification.)*

## 👥 Role-Based Architecture

The application provides dedicated interfaces for three main roles:

1. **Waiters (`/waiter`)**
   - Dashboard with active table list.
   - Flow for creating new orders and adding items to the cart.
   - Real-time order breakdown and invoice overview.
   
2. **Cooks (`/cook`)**
   - Kitchen board for tracking active orders.
   - Quick toggles to update preparation status.
   - Preparation performance statistics.

3. **Managers (`/manager`)**
   - Category and menu item management.
   - Sales statistics panel tracking revenue metrics and popular items.

## 🛠️ Get Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure API Endpoint

The app communicates with the backend microservices via the API Gateway. Ensure your `useApi.ts` hook points to the correct local IP address of your Gateway (e.g., `http://192.168.1.24:8000/api`) if running on a physical device.

### 3. Start the app

```bash
npx expo start
```

In the output, you can choose to open the app on an Android emulator, an iOS simulator, or via Expo Go on your physical device.
