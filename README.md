# Multi-Platform Dashboard System

Complete dashboard application with web, desktop (Windows), and mobile (iOS/Android) support.

## Project Structure

```
.
├── app/                      # Next.js web application
│   ├── page.tsx             # Main dashboard page
│   ├── globals.css          # Global styles with blue theme
│   └── layout.tsx           # Root layout
├── components/
│   ├── navigation.tsx       # Header navigation
│   └── tabs/
│       ├── analytics-tab.tsx   # Analytics with charts
│       ├── admin-tab.tsx       # User management
│       └── tasks-tab.tsx       # Kanban task board
├── mobile/                  # React Native (Expo) application
│   ├── App.tsx             # Main mobile app
│   ├── app.json            # Expo configuration
│   ├── eas.json            # Build configuration
│   └── package.json        # Mobile dependencies
├── public/
│   └── electron/           # Electron main process files
│       ├── main.ts         # Main process
│       └── preload.ts      # Preload script
├── forge.config.ts         # Electron Forge configuration
├── tailwind.config.ts      # Tailwind CSS configuration
└── package.json            # Web app dependencies

```

## Features

### Web Dashboard
- **Analytics Tab**: Revenue trends, user growth, engagement metrics with interactive charts (Recharts)
- **Admin Tab**: User management, role-based access control, user status management
- **Tasks Tab**: Kanban board for task management with multiple columns (To Do, In Progress, In Review, Done)
- **Blue Gradient Theme**: Modern design with blue color scheme and gradient effects
- **Responsive Design**: Mobile-friendly interface that works on all screen sizes

### Desktop Application (Windows)
- Built with Electron and Electron Forge
- Wraps the web application as a standalone Windows executable (.exe)
- Features:
  - System menu integration
  - Window management (minimize, maximize, close)
  - Auto-update capability
  - System tray integration support

### Mobile Application (iOS & Android)
- Built with React Native and Expo
- Cross-platform support for both iOS and Android
- Bottom tab navigation matching web dashboard
- Same analytics, admin, and task management features
- Built with EAS for easy distribution

## Installation & Setup

### Prerequisites
- Node.js 20+ and pnpm
- Git

### Web Dashboard Setup

```bash
# Install dependencies
pnpm install

# Run development server
pnpm run dev

# Build for production
pnpm run build

# Start production server
pnpm run start
```

The web app will be available at `http://localhost:3000`

### Desktop App Setup (Windows)

```bash
# Install dependencies (includes Electron packages)
pnpm install

# Run Electron in development mode
pnpm run electron-dev

# Build Windows installer (.exe)
pnpm run electron-build

# Package the application
pnpm run electron-package
```

Generated .exe files will be in `out/make/squirrel.windows/` directory.

**System Requirements for Desktop App:**
- Windows 7 or later
- No additional dependencies required (app is self-contained)

### Mobile App Setup (iOS & Android)

```bash
# Navigate to mobile directory
cd mobile

# Install dependencies
pnpm install

# Preview on local device or emulator
pnpm start

# Build for Android
pnpm run build:android

# Build for iOS (macOS required)
pnpm run build:ios

# Submit to stores
pnpm run submit
```

**For Development:**
- Install Expo Go app on your iOS or Android device
- Scan QR code from terminal after running `pnpm start`

## Color Scheme

The application uses a professional blue gradient theme:
- **Primary**: oklch(0.45 0.18 260) - Deep Blue
- **Secondary**: oklch(0.70 0.12 260) - Medium Blue
- **Accent**: oklch(0.55 0.20 240) - Bright Blue
- **Background**: oklch(0.98 0.01 260) - Light Blue Tint
- **Sidebar**: oklch(0.12 0.02 260) - Dark Blue

## Technology Stack

### Web
- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- Recharts (for charts)
- Lucide React (for icons)

### Desktop
- Electron 28
- Electron Forge
- TypeScript

### Mobile
- React Native
- Expo
- React Navigation
- Lucide React Native
- Recharts (for charts)

## API Integration

The dashboard is currently set up with mock data. To integrate with a real backend:

1. Create API endpoints in `/app/api/` directory
2. Update component data fetching to use `fetch` or `axios`
3. Implement proper error handling and loading states
4. Use environment variables for API endpoints

Example `.env.local`:
```
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_WS_URL=wss://api.example.com
```

## Building for Production

### Web to Vercel
```bash
pnpm run build
# Push to GitHub, connect to Vercel for automatic deployment
```

### Windows Desktop Installer
```bash
pnpm run electron-build
# Creates .exe installer in out/make/squirrel.windows/
```

### Mobile Apps
```bash
cd mobile
pnpm run build
# Requires EAS account for full builds
# Preview builds can be tested immediately on devices
```

## Customization

### Theme Colors
Edit `/app/globals.css` to modify the color variables:
- Update `--primary`, `--secondary`, `--accent` values
- Changes apply globally across all platforms

### Dashboard Layout
- Modify `/app/page.tsx` for main layout structure
- Update tab components in `/components/tabs/`
- Adjust sidebar navigation in `/components/navigation.tsx`

### Mobile Layout
- Edit `/mobile/App.tsx` for responsive design
- Adjust bottom navigation styling
- Modify screen components as needed

## Deployment

### Web Dashboard
1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel settings
3. Push to main branch for automatic deployment

### Desktop App
1. Build with `pnpm run electron-build`
2. Get code signing certificate for production (optional but recommended)
3. Distribute .exe file through your website or app store

### Mobile Apps
1. Use Expo Go for development/testing
2. Build with EAS for TestFlight (iOS) or Google Play (Android)
3. Configure store credentials in `eas.json`
4. Run `pnpm run submit` to distribute

## Troubleshooting

### Electron app won't start
- Ensure you're on Windows 7 or later
- Check that dependencies are installed: `pnpm install`
- Clear build cache: `rm -rf out/`

### Mobile app issues
- Clear Expo cache: `expo start --clear`
- Update Expo CLI: `npm install -g expo-cli@latest`
- Check device connection: `adb devices` (Android) or Xcode (iOS)

### Dashboard tabs not loading
- Verify all tab components are imported in `/app/page.tsx`
- Check browser console for errors
- Ensure Recharts library is installed: `pnpm install recharts`

## License

This project is provided as-is for dashboard system development.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review component documentation in source files
3. Verify all dependencies are installed and up to date
