// Utility functions for debugging errors in policy management

export const logErrorDetails = (error: any, context: string) => {
  console.group(`🚨 Error Debug: ${context}`);

  // Log basic error info
  console.error("Raw error object:", error);

  // Log error properties
  const errorProps = {
    name: error?.name,
    message: error?.message,
    code: error?.code,
    details: error?.details,
    hint: error?.hint,
    stack: error?.stack,
  };
  console.error("Error properties:", errorProps);

  // Try to stringify with all properties
  try {
    const stringified = JSON.stringify(
      error,
      Object.getOwnPropertyNames(error),
      2,
    );
    console.error("Stringified error:", stringified);
  } catch (stringifyError) {
    console.error("Could not stringify error:", stringifyError);
  }

  // Check for common database errors
  if (error?.code) {
    switch (error.code) {
      case "PGRST116":
        console.error(
          "🔍 Analysis: Table doesn't exist - database migration needed",
        );
        break;
      case "23505":
        console.error(
          "🔍 Analysis: Unique constraint violation - duplicate data",
        );
        break;
      case "23502":
        console.error(
          "🔍 Analysis: NOT NULL constraint violation - missing required field",
        );
        break;
      case "23503":
        console.error(
          "🔍 Analysis: Foreign key constraint violation - invalid reference",
        );
        break;
      case "23514":
        console.error(
          "🔍 Analysis: Check constraint violation - invalid value (e.g., payment_frequency)",
        );
        break;
      case "42P01":
        console.error("🔍 Analysis: Relation does not exist - table missing");
        break;
      case "42501":
        console.error(
          "🔍 Analysis: Insufficient privilege - RLS policy violation",
        );
        console.error(
          "💡 Solution: Check RLS policies or disable RLS temporarily",
        );
        break;
      default:
        console.error(`🔍 Analysis: Unknown error code ${error.code}`);
    }
  }

  console.groupEnd();
};

export const analyzeSupabaseError = (error: any) => {
  if (!error) return "Unknown error";

  if (error.code === "42501") {
    return "Permission denied: RLS policy violation. Run the RLS fix migration or check if you're logged in.";
  }

  if (error.code === "23514") {
    if (error.message?.includes("payment_frequency")) {
      return "Invalid payment frequency. Make sure to run the payment frequency migration to add 'twice' option.";
    }
    return "Check constraint violation - invalid data value";
  }

  if (error.code === "PGRST116" || error.code === "42P01") {
    return "Database tables not set up. Please run the policy_management_schema.sql script.";
  }

  if (error.code === "23505") {
    return "Duplicate data - this policy already exists";
  }

  if (error.code === "23502") {
    return "Missing required field - please fill in all required information";
  }

  return error.message || "Unknown database error";
};
