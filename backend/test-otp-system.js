import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Parse .env file manually
function loadEnv() {
  const envPath = path.join(__dirname, ".env");
  const envContent = fs.readFileSync(envPath, "utf-8");
  const env = {};

  envContent
    .split("\n")
    .forEach((line) => {
      if (line.trim() && !line.startsWith("#")) {
        const [key, ...valueParts] = line.split("=");
        let value = valueParts.join("=").trim();
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }
        env[key.trim()] = value;
      }
    });

  return env;
}

const env = loadEnv();

async function testOTPSystem() {
  const supabaseUrl = env.VITE_SUPABASE_URL;
  const supabaseAnonKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("❌ Missing Supabase credentials in .env");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  console.log("🧪 Testing OTP System...\n");

  // Test 1: Check if table exists
  try {
    const { data, error } = await supabase
      .from("phone_otp")
      .select("id", { count: "exact", head: true });

    if (error && error.code === "PGRST116") {
      console.log("❌ phone_otp table does not exist");
      console.log("   Action: Need to run migration manually\n");
    } else if (error) {
      console.log("⚠️  Error checking table:", error.message);
    } else {
      console.log("✅ phone_otp table exists\n");
    }
  } catch (err) {
    console.log("❌ Table check failed:", err.message, "\n");
  }

  // Test 2: Check if generate_otp_for_phone function is callable
  try {
    console.log("Testing generate_otp_for_phone function...");
    const { data, error } = await supabase.rpc("generate_otp_for_phone", {
      p_phone_number: "+919876543210",
    });

    if (error) {
      console.log("❌ Function call failed:", error.message);
      console.log("   Details:", error.details, "\n");
    } else {
      console.log("✅ generate_otp_for_phone function works!");
      console.log("   Response:", data, "\n");
    }
  } catch (err) {
    console.log("❌ Function test failed:", err.message, "\n");
  }

  // Test 3: Check if verify_phone_otp function exists
  try {
    console.log("Testing verify_phone_otp function...");
    const { data, error } = await supabase.rpc("verify_phone_otp", {
      p_phone_number: "+919876543210",
      p_otp_code: "123456",
    });

    if (error) {
      console.log("❌ Function call failed:", error.message);
      console.log("   Details:", error.details, "\n");
    } else {
      console.log("✅ verify_phone_otp function works!");
      console.log("   Response:", data, "\n");
    }
  } catch (err) {
    console.log("❌ Function test failed:", err.message, "\n");
  }

  // Test 4: Check active_otp_requests view
  try {
    console.log("Testing active_otp_requests view...");
    const { data, error } = await supabase
      .from("active_otp_requests")
      .select("*");

    if (error) {
      console.log("❌ View query failed:", error.message, "\n");
    } else {
      console.log("✅ active_otp_requests view exists");
      console.log("   Records:", data.length, "\n");
    }
  } catch (err) {
    console.log("❌ View test failed:", err.message, "\n");
  }

  console.log("🎯 Summary:");
  console.log("   If all tests pass ✅ : App should work correctly");
  console.log("   If tests fail ❌   : Manual migration needed via Supabase Dashboard");
}

testOTPSystem();
