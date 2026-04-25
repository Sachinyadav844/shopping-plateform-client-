import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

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
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        env[key.trim()] = value;
      }
    });

  return env;
}

const env = loadEnv();

async function setupAdmin() {
  const supabaseUrl = env.VITE_SUPABASE_URL;
  const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    console.error("❌ Missing VITE_SUPABASE_URL in .env");
    process.exit(1);
  }

  if (!supabaseServiceKey) {
    console.log("⚠️ SUPABASE_SERVICE_ROLE_KEY not found in .env");
    console.log("\n📋 Manual Setup Instructions:");
    console.log("=====================================");
    console.log("1. Go to: https://app.supabase.com");
    console.log("2. Select your project: nnfrsebyyvhufwwiecpl");
    console.log("3. Go to Authentication > Users");
    console.log("4. Click 'Add User'");
    console.log("5. Enter:");
    console.log("   Email: shreejiclothing720@gmail.com");
    console.log("   Password: PankajJiiShreeJii@2026#720");
    console.log("6. Click 'Save'");
    console.log("\n7. Then go to SQL Editor and run:");
    console.log("=====================================");
    console.log(`
INSERT INTO public.user_roles (user_id, role)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'shreejiclothing720@gmail.com'),
  'admin'
)
ON CONFLICT (user_id, role) DO NOTHING;
    `);
    console.log("=====================================");
    console.log("\n✅ After that, try logging in again!");
    return;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    console.log("🔄 Creating admin user...");

    // Create admin user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: "shreejiclothing720@gmail.com",
      password: "PankajJiiShreeJii@2026#720",
      email_confirm: true,
    });

    if (authError) {
      if (authError.message.includes("already exists")) {
        console.log("ℹ️  Admin user already exists");
      } else {
        console.error("❌ Error creating user:", authError);
        process.exit(1);
      }
    } else {
      console.log("✅ Admin user created successfully!");
      console.log("   User ID:", authData.user.id);
    }

    // Get the user ID (either newly created or existing)
    const { data: userData, error: userError } = await supabase
      .from("auth.users")
      .select("id")
      .eq("email", "shreejiclothing720@gmail.com")
      .single();

    if (userError) {
      console.error("❌ Error fetching user:", userError);
      process.exit(1);
    }

    console.log("🔄 Assigning admin role...");

    // Assign admin role
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .insert({
        user_id: userData.id,
        role: "admin",
      })
      .select();

    if (roleError) {
      if (roleError.message.includes("duplicate key")) {
        console.log("ℹ️  Admin role already assigned");
      } else {
        console.error("❌ Error assigning role:", roleError);
        process.exit(1);
      }
    } else {
      console.log("✅ Admin role assigned successfully!");
    }

    console.log("\n✅ Admin setup complete!");
    console.log("📍 Login URL: http://localhost:8081/admin/login");
    console.log("📧 Email: shreejiclothing720@gmail.com");
    console.log("🔑 Password: PankajJiiShreeJii@2026#720");

  } catch (err) {
    console.error("❌ Unexpected error:", err.message);
    process.exit(1);
  }
}

setupAdmin();
