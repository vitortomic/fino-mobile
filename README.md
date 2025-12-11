# Fino Mobile - React Native App

React Native mobile application for the Fino Earnings Aggregator, providing the same features as the web client on iOS and Android.

## Features

✅ **User Authentication**
- Login and Registration
- JWT token management with AsyncStorage
- Automatic token refresh handling

✅ **Dashboard**
- Total earnings overview
- Connected platforms count
- Earnings breakdown by platform
- Quick action buttons

✅ **OnlyFans Integration**
- Add OnlyFans account ID
- Sync earnings and transactions
- View connected accounts

✅ **Platform Connections** (Facebook, YouTube, etc.)
- Open web client button for connecting new platforms
- View connected platforms
- Manual scrape trigger
- Disconnect platforms

✅ **Earnings View**
- List all earnings
- Filter by source
- Filter by date range
- Pull-to-refresh

## Tech Stack

- React Native 0.73
- TypeScript
- React Navigation (Stack + Bottom Tabs)
- AsyncStorage for token persistence
- Axios for API calls

## Prerequisites

- Node.js 18+
- npm or yarn
- **For iOS:** Xcode and CocoaPods
- **For Android:** Android Studio and Android SDK

## Installation

### 1. Navigate to the mobile app directory

```bash
cd fino-mobile
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install CocoaPods dependencies (iOS - Mac only)

```bash
# Install bundler if you don't have it
gem install bundler

# Install Ruby dependencies
bundle install

# Install CocoaPods dependencies
cd ios && bundle exec pod install && cd ..
```

### 4. Configure API URL

Edit `src/services/api.ts` and update the API_URL:

```typescript
// For iOS Simulator
const API_URL = 'http://localhost:4000';

// For Android Emulator
const API_URL = 'http://10.0.2.2:4000';

// For physical device (replace with your computer's IP)
const API_URL = 'http://192.168.1.XXX:4000';
```

## Running the App

### iOS Setup & Run

1. **Start Metro bundler** (in one terminal):
   ```bash
   npm start
   ```

2. **Run on iOS Simulator** (in another terminal):
   ```bash
   npm run ios
   ```

   Or open `ios/FinoMobileTemp.xcworkspace` in Xcode and run.

3. **Troubleshooting iOS Build:**
   - If you encounter FlipperKit errors, Flipper has been disabled in the Podfile
   - If build database is locked:
     ```bash
     # Clean build
     cd ios && xcodebuild clean -workspace FinoMobileTemp.xcworkspace -scheme FinoMobileTemp && cd ..

     # Remove DerivedData
     rm -rf ~/Library/Developer/Xcode/DerivedData/FinoMobileTemp-*

     # Try again
     npm run ios
     ```

### Android Setup & Run (Coming Soon)

Android support will be added in a future update.

## Project Structure

```
fino-mobile/
├── src/
│   ├── screens/           # App screens
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── OnlyFansScreen.tsx
│   │   ├── PlatformsScreen.tsx
│   │   └── EarningsScreen.tsx
│   ├── navigation/        # Navigation setup
│   │   └── AppNavigator.tsx
│   ├── services/          # API service
│   │   └── api.ts
│   ├── types/             # TypeScript types
│   │   └── index.ts
│   └── styles/            # Shared styles
│       └── colors.ts
├── App.tsx                # Root component
└── index.js               # Entry point
```

## Screens

### 1. Authentication
- **LoginScreen**: Email/password login
- **RegisterScreen**: Create new account

### 2. Main App (Bottom Tabs)
- **Dashboard**: Earnings overview and quick actions
- **OnlyFans**: Manage OnlyFans accounts and sync data
- **Platforms**: View connected platforms (Facebook, YouTube, etc.)
- **Earnings**: Filter and view all earnings

## API Integration

All API calls go through the `ApiService` class in `src/services/api.ts`.

### Features:
- Automatic token injection in request headers
- Auto-logout on 401/403 responses
- Error handling with user-friendly messages
- TypeScript interfaces for all requests/responses

### Example Usage:

```typescript
import api from '../services/api';

// Login
const response = await api.login({ email, password });

// Get earnings
const earnings = await api.getAllEarnings();

// Sync OnlyFans
await api.syncOnlyFansEarnings(accountId);
```

## State Management

Currently using component-level state with hooks:
- `useState` for local state
- `useEffect` for data loading
- `useCallback` for memoized functions
- AsyncStorage for token persistence

**Future improvement:** Consider adding Redux/Context API for global state.

## Navigation Flow

```
App.tsx (checks auth state)
  ├─ Not Authenticated → Auth Stack
  │   ├─ LoginScreen
  │   └─ RegisterScreen
  │
  └─ Authenticated → Main Tabs
      ├─ Dashboard
      ├─ OnlyFans
      ├─ Platforms
      └─ Earnings
```

## Platform Connection Limitation

**Important:** The mobile app **cannot open browser windows** for manual platform logins like the web client does.

**Solution:**
- The mobile app includes an **"Open Web Client"** button on both the Dashboard and Platforms screens
- Tapping this button opens the web client in your device's browser
- You can then log in to platforms and connect them
- Connected platforms automatically sync to the mobile app

**Mobile app capabilities:**
1. View connected platforms
2. Trigger manual scrapes for existing connections
3. Disconnect platforms
4. Open web client to connect new platforms

**Future improvement:** Implement in-app WebView for platform logins.

## Styling

- Centralized color palette in `src/styles/colors.ts`
- Consistent spacing, fonts, and border radius
- React Native StyleSheet for performance
- Platform-specific styles where needed

## Development Tips

### Hot Reload
- Shake device → "Enable Fast Refresh"
- Or press `R` in Metro terminal

### Debugging
```bash
# iOS
npm run ios -- --simulator="iPhone 15 Pro"

# Android Logcat
adb logcat *:S ReactNative:V ReactNativeJS:V

# React DevTools
npm install -g react-devtools
react-devtools
```

### Building for Release

**iOS:**
```bash
cd ios
xcodebuild -workspace FinoMobileTemp.xcworkspace -scheme FinoMobileTemp archive
```

**Android:**
Coming soon.

## Troubleshooting

### Metro Bundler Issues
```bash
npm start -- --reset-cache
```

### iOS Build Issues
```bash
cd ios && pod deintegrate && pod install && cd ..
```

### Android Build Issues
```bash
cd android && ./gradlew clean && cd ..
```

### Cannot Connect to API

1. **Check API is running:**
   ```bash
   curl http://localhost:4000/health
   ```

2. **iOS Simulator:** Use `localhost`

3. **Android Emulator:** Use `10.0.2.2`

4. **Physical Device:**
   - Ensure device on same network
   - Use computer's local IP
   - Disable firewall temporarily

## Testing Backend Connection

Add this to any screen to test:

```typescript
useEffect(() => {
  fetch('http://localhost:4000/health')
    .then(r => r.json())
    .then(data => console.log('API connected:', data))
    .catch(err => console.error('API error:', err));
}, []);
```

## Environment-Specific Configuration

**Development:** Localhost API
**Staging:** Staging server URL
**Production:** Production API URL

Update `src/services/api.ts` accordingly.

## Security Notes

- Tokens stored in AsyncStorage (secure on both platforms)
- HTTPS required in production
- No sensitive data in source code
- API URL should be environment variable

## Future Enhancements

- [ ] Push notifications for earnings updates
- [ ] Biometric authentication (Face ID / Fingerprint)
- [ ] Dark mode support
- [ ] Charts and graphs for earnings visualization
- [ ] Export earnings data (CSV, PDF)
- [ ] In-app WebView for platform logins
- [ ] Offline support with local database
- [ ] Redux or Context API for state management

## CI/CD

**Recommended setup:**
- Fastlane for automated builds
- CodePush for OTA updates
- App Center for distribution
- GitHub Actions for CI

## Contributing

1. Create feature branch
2. Make changes
3. Test on both iOS and Android
4. Submit pull request

## License

ISC

## Support

For issues or questions, see the main README in the root directory.

---

**Mobile app provides the core features of the Fino Earnings Aggregator on the go!** 📱
