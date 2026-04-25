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
        // Remove quotes
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        env[key.trim()] = value;
      }
    });

  return env;
}

const env = loadEnv();

async function runMigration() {
  const supabaseUrl = env.VITE_SUPABASE_URL;
  const supabaseAnonKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("❌ Missing Supabase credentials in .env");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  // Read the migration file
  const migrationPath = path.join(
    __dirname,
    "supabase/migrations/20260414_create_otp_table.sql"
  );
  const sql = fs.readFileSync(migrationPath, "utf-8");

  console.log("🔄 Running OTP table migration...");

  try {
    const { data, error } = await supabase.rpc("exec_sql", {
      sql_query: sql,
    });

    if (error) {
      console.error("❌ Migration failed:", error);
      // Try alternative: check if function already exists
      await checkFunctionExists(supabase);
    } else {
      console.log("✅ Migration completed successfully!");
      console.log(data);
    }
  } catch (err) {
    console.log("⚠️ Note: Supabase RPC method not available");
    console.log("📋 Manual steps:");
    console.log("1. Go to: https://app.supabase.com/project/nnfrsebyyvhufwwiecpl");
    console.log("2. Navigate to SQL Editor");
    console.log(
      '3. Click "New Query" and paste the contents of: supabase/migrations/20260414_create_otp_table.sql'
    );
    console.log("4. Click Run");
    process.exit(1);
  }
}

async function checkFunctionExists(supabase) {
  try {
    const { data, error } = await supabase.rpc(
      "generate_otp_for_phone",
      {
        p_phone_number: "9876543210",
      },
      { head: true }
    );

    if (!error) {
      console.log("✅ OTP function already exists!");
    }
  } catch (err) {
    console.log("Function check inconclusive");
  }
}

runMigration();
