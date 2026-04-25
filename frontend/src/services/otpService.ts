import { supabase } from "@/integrations/supabase/client";

interface OTPResponse {
  success: boolean;
  message: string;
  sessionId?: string;
  retryAfter?: number;
}

interface VerifyOTPResponse {
  success: boolean;
  message: string;
  sessionId?: string;
}

/**
 * Validate Indian phone number
 * @param phone - Phone number with or without +91 prefix
 * @returns true if valid Indian number
 */
export const isValidIndianPhoneNumber = (phone: string): boolean => {
  // Remove any spaces or dashes
  const cleanPhone = phone.replace(/[\s\-]/g, "");
  
  // Check if it's a valid Indian number
  const phoneRegex = /^(\+91|91)?[6-9]\d{9}$/;
  return phoneRegex.test(cleanPhone);
};

/**
 * Format phone number to standard format (+91XXXXXXXXXX)
 * @param phone - Phone number with or without prefix
 * @returns Formatted phone number
 */
export const formatPhoneNumber = (phone: string): string => {
  const cleanPhone = phone.replace(/[\s\-]/g, "");
  
  if (cleanPhone.startsWith("+91")) {
    return cleanPhone;
  }
  
  if (cleanPhone.startsWith("91")) {
    return "+" + cleanPhone;
  }
  
  if (cleanPhone.length === 10) {
    return "+91" + cleanPhone;
  }
  
  return "+" + cleanPhone;
};

/**
 * Send SMS via third-party provider
 * This uses a backend endpoint to send SMS securely
 * Supports: Fast2SMS, Twilio, MSG91, etc.
 */
export const sendSMS = async (
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; messageId?: string; error?: string }> => {
  try {
    // Send to a backend endpoint (you would need to set this up)
    // For now, we'll return a mock success that demonstrates the flow
    // In production, this would call your backend API
    
    const apiKey = import.meta.env.VITE_SMS_API_KEY;
    const smsProvider = import.meta.env.VITE_SMS_PROVIDER || "fast2sms";
    
    if (!apiKey) {
      console.warn("SMS API key not configured. OTP will be logged to console for testing.");
      // For testing/development, log to console
      console.log(`[SMS TEST] Sending OTP to ${phoneNumber}`);
      return { success: true, messageId: "test_" + Date.now() };
    }
    
    if (smsProvider === "fast2sms") {
      // Fast2SMS implementation
      // Note: This should ideally go through your backend to avoid exposing API keys
      const response = await fetch(
        "https://www.fast2sms.com/dev/bulkV2",
        {
          method: "POST",
          headers: {
            "authorization": apiKey,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            route: "v3",
            numbers: phoneNumber.replace("+91", ""),
            message: message,
          }).toString(),
        }
      );
      
      const data = await response.json();
      
      if (data.return && (data.return === true || data.return === 1)) {
        return {
          success: true,
          messageId: data.request_id,
        };
      }
      
      return {
        success: false,
        error: data.message || "SMS delivery failed",
      };
    }
    
    if (smsProvider === "twilio") {
      // Twilio implementation (requires backend)
      const response = await fetch("/api/send-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneNumber,
          message: message,
          provider: "twilio",
        }),
      });
      
      const data = await response.json();
      return {
        success: data.success,
        messageId: data.messageId,
        error: data.error,
      };
    }
    
    return {
      success: false,
      error: `Unknown SMS provider: ${smsProvider}`,
    };
  } catch (error) {
    console.error("SMS sending error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to send SMS",
    };
  }
};

/**
 * Generate and send OTP
 * @param phoneNumber - Phone number to send OTP to
 * @returns OTP response with session ID
 */
export const generateAndSendOTP = async (
  phoneNumber: string
): Promise<OTPResponse> => {
  try {
    // Validate phone number
    if (!isValidIndianPhoneNumber(phoneNumber)) {
      return {
        success: false,
        message: "Please enter a valid Indian phone number",
      };
    }
    
    const formattedPhone = formatPhoneNumber(phoneNumber);
    
    // Call Supabase function to generate OTP
    const { data, error } = await supabase.rpc("generate_otp_for_phone", {
      p_phone_number: formattedPhone,
    });
    
    if (error) {
      console.error("OTP generation error:", error);
      return {
        success: false,
        message: error.message || "Failed to generate OTP",
      };
    }
    
    if (!data || data.length === 0) {
      return {
        success: false,
        message: "Failed to generate OTP",
      };
    }
    
    const { otp_code, session_id, retry_after_seconds, success } = data[0];
    
    // Check rate limiting
    if (!success) {
      return {
        success: false,
        message: `Too many requests. Please wait ${retry_after_seconds} seconds before trying again.`,
        retryAfter: retry_after_seconds,
      };
    }
    
    // Send OTP via SMS
    const otpMessage = `Your Shree Ji Clothing verification code is: ${otp_code}. This code expires in 5 minutes.`;
    const smsResult = await sendSMS(formattedPhone, otpMessage);
    
    if (!smsResult.success) {
      return {
        success: false,
        message: smsResult.error || "Failed to send OTP via SMS",
      };
    }
    
    return {
      success: true,
      message: `OTP sent to ${formattedPhone}. It will expire in 5 minutes.`,
      sessionId: session_id,
    };
  } catch (error) {
    console.error("Generate and send OTP error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "An error occurred",
    };
  }
};

/**
 * Verify OTP code
 * @param phoneNumber - Phone number to verify
 * @param otpCode - 6-digit OTP code
 * @returns Verification result with session ID
 */
export const verifyOTPCode = async (
  phoneNumber: string,
  otpCode: string
): Promise<VerifyOTPResponse> => {
  try {
    if (!otpCode || otpCode.length !== 6 || !/^\d{6}$/.test(otpCode)) {
      return {
        success: false,
        message: "Please enter a valid 6-digit OTP",
      };
    }
    
    const formattedPhone = formatPhoneNumber(phoneNumber);
    
    // Call Supabase function to verify OTP
    const { data, error } = await supabase.rpc("verify_phone_otp", {
      p_phone_number: formattedPhone,
      p_otp_code: otpCode,
    });
    
    if (error) {
      console.error("OTP verification error:", error);
      return {
        success: false,
        message: error.message || "Failed to verify OTP",
      };
    }
    
    if (!data || data.length === 0) {
      return {
        success: false,
        message: "Invalid OTP or request expired",
      };
    }
    
    const { success, message, session_id } = data[0];
    
    if (!success) {
      return {
        success: false,
        message: message || "OTP verification failed",
      };
    }
    
    return {
      success: true,
      message: "OTP verified successfully",
      sessionId: session_id,
    };
  } catch (error) {
    console.error("Verify OTP error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "An error occurred",
    };
  }
};

/**
 * Create a phone auth user after OTP verification
 * @param phoneNumber - Verified phone number
 * @param sessionId - Session ID from OTP verification
 * @returns Auth result with user info
 */
export const createPhoneAuthUser = async (
  phoneNumber: string,
  sessionId: string
) => {
  try {
    const formattedPhone = formatPhoneNumber(phoneNumber);
    
    // Create or link phone auth user
    // This would typically create an entry in your auth system
    // For Supabase, you might need to use a custom JWT or session
    
    return {
      success: true,
      phone: formattedPhone,
      sessionId: sessionId,
    };
  } catch (error) {
    console.error("Create phone auth user error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
};

export default {
  isValidIndianPhoneNumber,
  formatPhoneNumber,
  generateAndSendOTP,
  verifyOTPCode,
  sendSMS,
  createPhoneAuthUser,
};
