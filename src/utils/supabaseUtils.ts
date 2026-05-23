// Supabase utility wrapper with retry functionality and enhanced error handling

import { supabase } from "@/integrations/supabase/client";
import { retryWithBackoff, isNetworkError } from "./networkUtils";
import { logError } from "./errorLogger";

interface SupabaseQueryOptions {
  maxRetries?: number;
  retryDelay?: number;
  context?: string;
}

// Enhanced Supabase query wrapper with automatic retry
export const executeSupabaseQuery = async <T>(
  queryFn: () => Promise<{ data: T | null; error: any }>,
  options: SupabaseQueryOptions = {},
): Promise<{ data: T | null; error: any }> => {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    context = "Supabase Query",
  } = options;

  try {
    const result = await retryWithBackoff(
      async () => {
        const { data, error } = await queryFn();

        if (error) {
          // Log the error with context
          logError(error, { context, silent: false });

          // If it's a network error, throw it so retry logic can handle it
          if (isNetworkError(error)) {
            throw error;
          }

          // For non-network errors, return the error without retrying
          return { data, error };
        }

        return { data, error: null };
      },
      maxRetries,
      retryDelay,
    );

    return result;
  } catch (error) {
    // If all retries failed, log and return the error
    const errorMessage = logError(error, {
      context: `${context} - All retries failed`,
    });
    return {
      data: null,
      error: { message: errorMessage, originalError: error },
    };
  }
};

// Wrapper for common Supabase operations
export class SupabaseHelper {
  // Enhanced select with retry
  static async select<T>(
    table: string,
    query: string = "*",
    filters: Record<string, any> = {},
    options: SupabaseQueryOptions = {},
  ): Promise<{ data: T[] | null; error: any }> {
    return executeSupabaseQuery(
      async () => {
        let queryBuilder = supabase.from(table).select(query);

        // Apply filters
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            queryBuilder = queryBuilder.eq(key, value);
          }
        });

        return await queryBuilder;
      },
      { ...options, context: `Select from ${table}` },
    );
  }

  // Enhanced insert with retry
  static async insert<T>(
    table: string,
    data: any,
    options: SupabaseQueryOptions = {},
  ): Promise<{ data: T | null; error: any }> {
    return executeSupabaseQuery(
      async () => {
        return await supabase.from(table).insert(data).select().single();
      },
      { ...options, context: `Insert into ${table}` },
    );
  }

  // Enhanced update with retry
  static async update<T>(
    table: string,
    data: any,
    filters: Record<string, any>,
    options: SupabaseQueryOptions = {},
  ): Promise<{ data: T | null; error: any }> {
    return executeSupabaseQuery(
      async () => {
        let queryBuilder = supabase.from(table).update(data);

        // Apply filters
        Object.entries(filters).forEach(([key, value]) => {
          queryBuilder = queryBuilder.eq(key, value);
        });

        return await queryBuilder.select().single();
      },
      { ...options, context: `Update ${table}` },
    );
  }

  // Enhanced delete with retry
  static async delete(
    table: string,
    filters: Record<string, any>,
    options: SupabaseQueryOptions = {},
  ): Promise<{ data: any; error: any }> {
    return executeSupabaseQuery(
      async () => {
        let queryBuilder = supabase.from(table).delete();

        // Apply filters
        Object.entries(filters).forEach(([key, value]) => {
          queryBuilder = queryBuilder.eq(key, value);
        });

        return await queryBuilder;
      },
      { ...options, context: `Delete from ${table}` },
    );
  }
}

// Connection health check
export const checkSupabaseConnection = async (): Promise<boolean> => {
  try {
    const { error } = await executeSupabaseQuery(
      () => supabase.from("expenses").select("id").limit(1),
      { maxRetries: 1, context: "Connection Health Check" },
    );

    return !error;
  } catch {
    return false;
  }
};

// Reconnection utility
export const attemptReconnection = async (
  onSuccess?: () => void,
  onFailure?: (error: any) => void,
): Promise<boolean> => {
  console.log("🔄 Attempting to reconnect to Supabase...");

  const isConnected = await checkSupabaseConnection();

  if (isConnected) {
    console.log("✅ Supabase connection restored!");
    onSuccess?.();
    return true;
  } else {
    console.log("❌ Supabase connection still failing");
    onFailure?.(new Error("Unable to reconnect to Supabase"));
    return false;
  }
};

// Auto-retry wrapper for existing hooks
export const withSupabaseRetry = <T extends (...args: any[]) => Promise<any>>(
  fn: T,
  context: string = "Unknown Operation",
): T => {
  return (async (...args: any[]) => {
    try {
      return await retryWithBackoff(
        () => fn(...args),
        3, // max retries
        1000, // base delay
      );
    } catch (error) {
      logError(error, { context: `${context} - Final attempt failed` });
      throw error;
    }
  }) as T;
};
