import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "./api";

interface InternalAxiosRequestInterceptor {
  fulfilled: (config: any) => any;
  rejected: (error: any) => any;
  synchronous: boolean;
  runWhen: null | ((config: any) => boolean);
}

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value.toString();
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});

describe("api utility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
  });

  it("should have the correct base URL", () => {
    expect(api.defaults.baseURL).toBe("http://localhost:5226/api");
  });

  it("should have a request interceptor that adds the token", () => {
    const token = "test-token";
    const authStorage = JSON.stringify({
      state: { token },
    });
    localStorageMock.setItem("auth-storage", authStorage);

    // Access the interceptors from the api instance
    const handlers = (api.interceptors.request as any)
      .handlers as InternalAxiosRequestInterceptor[];
    expect(handlers.length).toBeGreaterThan(0);

    const interceptor = handlers[0].fulfilled;
    const config = { headers: {} };
    const result = interceptor(config);

    expect(result.headers.Authorization).toBe(`Bearer ${token}`);
  });

  it("should not add Authorization header if no token is present", () => {
    localStorageMock.clear();

    const handlers = (api.interceptors.request as any)
      .handlers as InternalAxiosRequestInterceptor[];
    const interceptor = handlers[0].fulfilled;
    const config = { headers: {} };
    const result = interceptor(config);

    expect(result.headers.Authorization).toBeUndefined();
  });
});
