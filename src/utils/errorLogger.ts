// Comprehensive error logging utility

import { isNetworkError, getNetworkErrorMessage } from "./networkUtils";

export interface ErrorLogOptions {
  context?: string;
  silent?: boolean;
  includeStack?: boolean;
}

export const logError = (error: any, options: ErrorLogOptions = {}) => {
  const { context = "Unknown", silent = false, includeStack = true } = options;

  // Extract meaningful error message
  const errorMessage = extractErrorMessage(error);

  if (!silent) {
    console.group(`🚨 Error in ${context}`);
    console.error("Message:", errorMessage);
    console.error("Raw error:", error);

    if (includeStack && error?.stack) {
      console.error("Stack trace:", error.stack);
    }

    // Log additional properties for Supabase errors
    if (error?.code) {
      console.error("Error code:", error.code);
    }
    if (error?.details) {
      console.error("Error details:", error.details);
    }
    if (error?.hint) {
      console.error("Error hint:", error.hint);
    }

    console.groupEnd();
  }

  return errorMessage;
};

export const extractErrorMessage = (
  error: any,
  defaultMessage?: string,
): string => {
  // Handle null/undefined
  if (!error) {
    return defaultMessage || "Unknown error occurred";
  }

  // Handle network errors specifically
  if (isNetworkError(error)) {
    return getNetworkErrorMessage(error);
  }

  // Handle string errors
  if (typeof error === "string") {
    return error;
  }

  // Handle Error objects and Supabase errors
  if (error?.message) {
    return error.message;
  } else if (error?.error?.message) {
    return error.error.message;
  } else if (error?.details) {
    return error.details;
  } else if (error?.hint) {
    return error.hint;
  } else if (error?.code) {
    return `Database error (${error.code})`;
  }

  // Handle objects with status codes
  if (error && typeof error === "object") {
    if (error.status === 404) {
      return "Resource not found. Please check the database setup.";
    } else if (error.status === 401) {
      return "Authentication failed. Please sign in again.";
    } else if (error.status === 403) {
      return "Permission denied. Check your database permissions.";
    } else if (error.status === 0 || !error.status) {
      return "Network error: Unable to reach the server. Please check your connection.";
    } else if (error.status) {
      return `Request failed with status ${error.status}`;
    }
  }

  // Last resort - try to stringify the error
  try {
    const stringified = JSON.stringify(error, null, 2);
    if (stringified !== "{}") {
      return `Error: ${stringified}`;
    }
  } catch {
    // Fallback if JSON.stringify fails
  }

  return defaultMessage || "An unexpected error occurred";
};

// Convenience functions for common use cases
export const logNetworkError = (error: any, context: string) => {
  return logError(error, { context: `Network - ${context}` });
};

export const logDatabaseError = (error: any, context: string) => {
  return logError(error, { context: `Database - ${context}` });
};

export const logUIError = (error: any, context: string) => {
  return logError(error, { context: `UI - ${context}` });
};

// Silent error extraction (for when you just need the message)
export const getErrorMessage = (
  error: any,
  defaultMessage?: string,
): string => {
  return extractErrorMessage(error, defaultMessage);
};
