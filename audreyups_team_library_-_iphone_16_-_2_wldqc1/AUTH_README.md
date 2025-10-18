# Authentication System Documentation

## Overview

This authentication system provides secure user management for the Aggie Marketplace application with the following features:

- **Secure Password Storage**: Passwords are hashed using bcrypt with salt rounds
- **JWT Token Authentication**: Access and refresh tokens for secure API access
- **Email Verification**: TAMU email verification required for account activation
- **Account Security**: Failed login attempt tracking and account locking
- **Password Strength Validation**: Enforced password requirements
- **Protected Routes**: Route protection based on authentication status

## Security Features

### Password Security
- **Never store plain text passwords** - All passwords are hashed using bcrypt
- **Strong password requirements**:
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character
- **Password strength meter** for user feedback

### Token Security
- **JWT tokens** with configurable expiration
- **Refresh token rotation** for enhanced security
- **Token blacklisting** for secure logout
- **Automatic token refresh** on expiration

### Account Security
- **Account locking** after 5 failed login attempts (30-minute lockout)
- **Email verification** required for account activation
- **TAMU email validation** (must end with @tamu.edu)

## File Structure

```
src/
├── contexts/
│   └── AuthContext.tsx          # Authentication context and hooks
├── components/
│   └── ProtectedRoute.tsx        # Route protection components
├── lib/
│   ├── passwordUtils.ts          # Password hashing and validation
│   ├── jwtUtils.ts              # JWT token management
│   └── userDatabase.ts          # User storage and management
├── screens/
│   └── types/
│       └── auth.ts              # Authentication type definitions
server/
└── authServer.js                # Authentication API endpoints
```

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/complete-registration` | Complete registration with verification code |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/logout` | User logout |
| GET | `/api/auth/me` | Get current user profile |
| POST | `/api/auth/change-password` | Change user password |
| POST | `/api/auth/refresh` | Refresh access token |

### Email Verification Endpoints (Existing)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/send-code` | Send verification code |
| POST | `/api/verify-code` | Verify email code |

## Usage Examples

### 1. Setting up Authentication Provider

```tsx
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      {/* Your app components */}
    </AuthProvider>
  );
}
```

### 2. Using Authentication in Components

```tsx
import { useAuth } from './contexts/AuthContext';

function LoginComponent() {
  const { login, isLoading } = useAuth();

  const handleLogin = async (credentials) => {
    const result = await login(credentials);
    if (result.success) {
      // Redirect to dashboard
    } else {
      // Show error message
    }
  };

  return (
    // Login form
  );
}
```

### 3. Protecting Routes

```tsx
import { ProtectedRoute, VerifiedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/create-account" element={<CreateAccount />} />
      
      {/* Requires authentication */}
      <Route path="/profile" element={
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      } />
      
      {/* Requires authentication AND verification */}
      <Route path="/dashboard" element={
        <VerifiedRoute>
          <Dashboard />
        </VerifiedRoute>
      } />
    </Routes>
  );
}
```

### 4. Password Validation

```tsx
import { validatePassword, getPasswordStrength } from './lib/passwordUtils';

function PasswordInput({ password, onChange }) {
  const validation = validatePassword(password);
  const strength = getPasswordStrength(password);

  return (
    <div>
      <input 
        type="password" 
        value={password} 
        onChange={onChange} 
      />
      {!validation.isValid && (
        <ul>
          {validation.errors.map(error => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <div style={{ color: strength.color }}>
        Password Strength: {strength.label}
      </div>
    </div>
  );
}
```

## Environment Variables

Create a `.env` file in your project root:

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=Aggie Marketplace <noreply@aggie-marketplace.com>

# Server Configuration
PORT=4000
FRONTEND_URL=http://localhost:5173
```

## Running the Application

### Install Dependencies
```bash
npm install
```

### Run with Authentication
```bash
# Run frontend, original server, and auth server
npm run start:with-auth

# Or run individually:
npm run dev              # Frontend only
npm run start:server     # Original server only
npm run start:auth-server # Auth server only
```

## Security Best Practices

### For Developers

1. **Never log passwords** - Always use password hashing
2. **Use HTTPS in production** - JWT tokens should only be sent over secure connections
3. **Set strong JWT secrets** - Use cryptographically secure random strings
4. **Implement rate limiting** - Prevent brute force attacks
5. **Regular security audits** - Review and update dependencies

### For Users

1. **Use strong passwords** - Follow the password requirements
2. **Don't share accounts** - Each user should have their own account
3. **Log out when done** - Especially on shared computers
4. **Report suspicious activity** - Contact administrators if needed

## Database Considerations

The current implementation uses in-memory storage for development. For production:

1. **Replace with a real database** (PostgreSQL, MongoDB, etc.)
2. **Implement database migrations** for schema changes
3. **Add database indexes** for performance
4. **Implement connection pooling** for scalability
5. **Add database backup strategies**

## Troubleshooting

### Common Issues

1. **"Token verification failed"**
   - Check JWT_SECRET is set correctly
   - Verify token hasn't expired
   - Ensure token format is correct

2. **"Account is locked"**
   - Wait 30 minutes or reset failed attempts
   - Check for brute force protection

3. **"Email verification required"**
   - Complete email verification process
   - Check spam folder for verification emails

4. **"Invalid credentials"**
   - Verify username/email and password
   - Check if account exists and is verified

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
DEBUG=auth:*
```

## Future Enhancements

- [ ] Two-factor authentication (2FA)
- [ ] Social login integration
- [ ] Password reset via email
- [ ] Account recovery options
- [ ] Admin user management
- [ ] Audit logging
- [ ] Session management
- [ ] OAuth integration
