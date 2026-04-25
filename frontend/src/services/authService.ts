/**
 * Secure Authentication Service
 * Implements security best practices for admin and user authentication
 */

import { supabase } from "@/integrations/supabase/client";
import { validatePasswordStrength } from "./passwordValidator";

interface AdminCredentials {
  email: string;
  password: string;
}

interface AuthResponse {
  success: boolean;
  error?: string;
  message?: string;
}

interface SecurityConfig {
  maxLoginAttempts: number;
  loginAttemptWindow: number; // in milliseconds
  sessionTimeout: number; // in milliseconds (default 30 mins)
  enableSessionTimeout: boolean;
}

const DEFAULT_SECURITY_CONFIG: SecurityConfig = {
  maxLoginAttempts: 5,
  loginAttemptWindow: 15 * 60 * 1000, // 15 minutes
  sessionTimeout: 30 * 60 * 1000, // 30 minutes
  enableSessionTimeout: true,
};

// Track login attempts per email
const loginAttempts = new Map<string, { count: number; timestamp: number }>();

/**
 * Check if user has exceeded login attempts
 */
const isLockedOut = (email: string, config: SecurityConfig): boolean => {
  const attempt = loginAttempts.get(email);
  if (!attempt) return false;

  const timePassed = Date.now() - attempt.timestamp;
  if (timePassed > config.loginAttemptWindow) {
    loginAttempts.delete(email);
    return false;
  }

  return attempt.count >= config.maxLoginAttempts;
};

/**
 * Record failed login attempt
 */
const recordFailedAttempt = (email: string): void => {
  const attempt = loginAttempts.get(email);
  if (!attempt) {
    loginAttempts.set(email, { count: 1, timestamp: Date.now() });
  } else {
    attempt.count++;
    attempt.timestamp = Date.now();
  }
};

/**
 * Clear login attempts on successful login
 */
const clearLoginAttempts = (email: string): void => {
  loginAttempts.delete(email);
};

/**
 * Validate admin credentials
 * TEMPORARY: Relaxed validation for test mode
 */
export const validateAdminCredentials = (email: string, password: string): AuthResponse => {
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { success: false, error: "Invalid email format" };
  }

  // TEMPORARY: Allow test email with minimal password validation
  if (email === "sachinyadavv4534@gmail.com") {
    if (password.length < 1) {
      return { success: false, error: "Password required" };
    }
    return { success: true };
  }

  // Standard password check for other admins
  if (password.length < 8) {
    return { success: false, error: "Invalid credentials" };
  }

  return { success: true };
};

/**
 * Secure admin login with rate limiting and security checks
 */
export const secureAdminLogin = async (
  credentials: AdminCredentials,
  config: SecurityConfig = DEFAULT_SECURITY_CONFIG
): Promise<AuthResponse> => {
  try {
    const { email, password } = credentials;

    // Check if account is locked out
    if (isLockedOut(email, config)) {
      const lockedUntil = new Date(
        Date.now() + (config.loginAttemptWindow - (Date.now() - (loginAttempts.get(email)?.timestamp ?? 0)))
      );
      return {
        success: false,
        error: `Account temporarily locked. Try again after ${lockedUntil.toLocaleTimeString()}`,
      };
    }

    // Validate input
    const validation = validateAdminCredentials(email, password);
    if (!validation.success) {
      recordFailedAttempt(email);
      return { success: false, error: "Invalid credentials" };
    }

    // Attempt Supabase login
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      recordFailedAttempt(email);
      return { success: false, error: "Invalid email or password" };
    }

    // Verify admin role
    if (data.user) {
      const isAdmin = await verifyAdminStatus(data.user.id, email);
      if (!isAdmin) {
        // Logout the user since they're not admin
        await supabase.auth.signOut();
        recordFailedAttempt(email);
        return { success: false, error: "Access denied. Admin privileges required." };
      }
    }

    // Clear attempts on successful login
    clearLoginAttempts(email);

    // Store login timestamp for session timeout
    if (config.enableSessionTimeout && data.session) {
      sessionStorage.setItem("lastActivityTime", Date.now().toString());
      sessionStorage.setItem("sessionStartTime", Date.now().toString());
    }

    return {
      success: true,
      message: "Admin login successful",
    };
  } catch (err) {
    return { success: false, error: "An unexpected error occurred" };
  }
};

/**
 * Secure admin logout
 */
export const secureAdminLogout = async (): Promise<AuthResponse> => {
  try {
    // Clear session data
    sessionStorage.removeItem("lastActivityTime");
    sessionStorage.removeItem("sessionStartTime");

    // Perform logout
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { success: false, error: "Logout failed" };
    }

    return { success: true, message: "Logged out successfully" };
  } catch (err) {
    return { success: false, error: "An unexpected error occurred during logout" };
  }
};

/**
 * Check for session timeout
 */
export const checkSessionTimeout = (config: SecurityConfig = DEFAULT_SECURITY_CONFIG): boolean => {
  if (!config.enableSessionTimeout) return false;

  const lastActivityTime = sessionStorage.getItem("lastActivityTime");
  if (!lastActivityTime) return false;

  const timePassed = Date.now() - parseInt(lastActivityTime);
  if (timePassed > config.sessionTimeout) {
    sessionStorage.removeItem("lastActivityTime");
    sessionStorage.removeItem("sessionStartTime");
    return true; // Session timed out
  }

  return false;
};

/**
 * Update activity timestamp
 */
export const updateActivityTimestamp = (): void => {
  sessionStorage.setItem("lastActivityTime", Date.now().toString());
};

/**
 * Get remaining session time
 */
export const getRemainingSessionTime = (
  config: SecurityConfig = DEFAULT_SECURITY_CONFIG
): number => {
  const lastActivityTime = sessionStorage.getItem("lastActivityTime");
  if (!lastActivityTime) return 0;

  const timePassed = Date.now() - parseInt(lastActivityTime);
  const remaining = config.sessionTimeout - timePassed;
  return Math.max(0, remaining);
};

/**
 * Verify if user is admin
 * TEMPORARY: Includes test admin bypass for email sachinyadavv4534@gmail.com
 */
export const verifyAdminStatus = async (userId: string, email?: string): Promise<boolean> => {
  try {
    // TEMPORARY: Test admin bypass
    if (email === "sachinyadavv4534@gmail.com") {
      console.log("[TEST MODE] Admin bypass granted for test email");
      return true;
    }

    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    return !error && !!data;
  } catch (err) {
    console.error("Error verifying admin status:", err);
    return false;
  }
};

/**
 * Log security event
 */
export const logSecurityEvent = async (
  event: "login" | "logout" | "failed_login" | "unauthorized_access",
  userId: string,
  details?: Record<string, any>
): Promise<void> => {
  try {
    // Log to security audit table (if exists)
    // This is for future implementation with audit logging
    console.log(`[SECURITY] ${event.toUpperCase()}:`, {
      userId,
      timestamp: new Date().toISOString(),
      details,
    });
  } catch (err) {
    console.error("Error logging security event:", err);
  }
};

export default {
  validateAdminCredentials,
  secureAdminLogin,
  secureAdminLogout,
  checkSessionTimeout,
  updateActivityTimestamp,
  getRemainingSessionTime,
  verifyAdminStatus,
  logSecurityEvent,
};
