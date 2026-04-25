/**
 * Email-based OTP Authentication Service
 * Uses Supabase's built-in email OTP functionality
 */

import { supabase } from "@/integrations/supabase/client";

interface OTPResponse {
  success: boolean;
  message: string;
  error?: string;
}

interface VerifyOTPResponse {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * Validate email format
 * @param email - Email address to validate
 * @returns true if valid email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Send OTP to email using Supabase
 * @param email - Email address to send OTP to
 * @returns OTP response
 */
export const sendEmailOtp = async (email: string): Promise<OTPResponse> => {
  try {
    // Validate email
    if (!email || !isValidEmail(email)) {
      return {
        success: false,
        message: "Please enter a valid email address",
        error: "Invalid email format",
      };
    }

    // Send OTP via Supabase
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      console.error("OTP sending error:", error);
      return {
        success: false,
        message: error.message || "Failed to send OTP",
        error: error.message,
      };
    }

    return {
      success: true,
      message: `OTP sent to ${email}. Check your email for the verification code.`,
    };
  } catch (error) {
    console.error("Send email OTP error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "An error occurred",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

/**
 * Verify OTP code sent to email
 * @param email - Email address
 * @param token - 6-digit OTP token
 * @returns Verification result
 */
export const verifyEmailOtp = async (
  email: string,
  token: string
): Promise<VerifyOTPResponse> => {
  try {
    // Validate inputs
    if (!email || !isValidEmail(email)) {
      return {
        success: false,
        message: "Invalid email address",
        error: "Invalid email",
      };
    }

    if (!token || token.length !== 6 || !/^\d{6}$/.test(token)) {
      return {
        success: false,
        message: "Please enter a valid 6-digit code",
        error: "Invalid OTP format",
      };
    }

    // Verify OTP using Supabase
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "email",
    });

    if (error) {
      console.error("OTP verification error:", error);
      return {
        success: false,
        message: error.message || "OTP verification failed",
        error: error.message,
      };
    }

    if (!data || !data.session) {
      return {
        success: false,
        message: "OTP verification failed",
        error: "No session created",
      };
    }

    return {
      success: true,
      message: "Email verified successfully",
    };
  } catch (error) {
    console.error("Verify email OTP error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "An error occurred",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export default {
  isValidEmail,
  sendEmailOtp,
  verifyEmailOtp,
};
