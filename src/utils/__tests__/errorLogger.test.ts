// Basic test for error logger utility

import { extractErrorMessage, getErrorMessage } from "../errorLogger";

// Mock console to capture logs
const originalConsole = console;
let mockConsole: any;

beforeEach(() => {
  mockConsole = {
    group: jest.fn(),
    groupEnd: jest.fn(),
    error: jest.fn(),
  };
  global.console = mockConsole as any;
});

afterEach(() => {
  global.console = originalConsole;
});

describe("errorLogger", () => {
  describe("extractErrorMessage", () => {
    it("should handle string errors", () => {
      const result = extractErrorMessage("Simple error message");
      expect(result).toBe("Simple error message");
    });

    it("should handle Error objects", () => {
      const error = new Error("Test error");
      const result = extractErrorMessage(error);
      expect(result).toBe("Test error");
    });

    it("should handle Supabase-style errors", () => {
      const error = {
        error: {
          message: "Database connection failed",
        },
      };
      const result = extractErrorMessage(error);
      expect(result).toBe("Database connection failed");
    });

    it("should handle objects with details", () => {
      const error = {
        details: "Detailed error information",
      };
      const result = extractErrorMessage(error);
      expect(result).toBe("Detailed error information");
    });

    it("should handle null/undefined", () => {
      expect(extractErrorMessage(null)).toBe("Unknown error occurred");
      expect(extractErrorMessage(undefined)).toBe("Unknown error occurred");
    });

    it("should use default message when provided", () => {
      expect(extractErrorMessage(null, "Custom default")).toBe(
        "Custom default",
      );
    });

    it("should handle [object Object] case", () => {
      const error = { someProperty: "value" };
      const result = extractErrorMessage(error);
      expect(result).not.toBe("[object Object]");
      expect(result).toContain("Error:");
    });
  });

  describe("getErrorMessage", () => {
    it("should be an alias for extractErrorMessage", () => {
      const error = new Error("Test message");
      expect(getErrorMessage(error)).toBe(extractErrorMessage(error));
    });
  });
});
