import axios, {
  isAxiosError,
  type AxiosRequestConfig,
} from "axios";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import type { ApiAuthTokens, ApiErrorResponse } from "../types/api";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");
const TOKEN_KEY = "r2s_access_token";
const REFRESH_TOKEN_KEY = "r2s_refresh_token";

type ApiRequestOptions = Pick<AxiosRequestConfig, "method"> & {
  data?: unknown;
  headers?: AxiosRequestConfig["headers"];
  skipAuth?: boolean;
};

function getWebStorage(): Storage | null {
  if (Platform.OS !== "web" || typeof localStorage === "undefined") return null;
  return typeof localStorage.getItem === "function" &&
    typeof localStorage.setItem === "function" &&
    typeof localStorage.removeItem === "function"
    ? localStorage
    : null;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

export async function getAccessToken() {
  if (Platform.OS === "web") {
    return getWebStorage()?.getItem(TOKEN_KEY) ?? null;
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

async function getRefreshToken() {
  if (Platform.OS === "web") {
    return getWebStorage()?.getItem(REFRESH_TOKEN_KEY) ?? null;
  }
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function setAuthTokens(tokens: ApiAuthTokens) {
  if (Platform.OS === "web") {
    const storage = getWebStorage();
    storage?.setItem(TOKEN_KEY, tokens.token);
    storage?.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, tokens.token);
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export async function clearAuthTokens() {
  if (Platform.OS === "web") {
    const storage = getWebStorage();
    storage?.removeItem(TOKEN_KEY);
    storage?.removeItem(REFRESH_TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

function isApiError(value: unknown): value is ApiErrorResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { message?: unknown }).message === "string"
  );
}

function unwrap<T>(value: T): T {
  if (typeof value === "object" && value !== null && "data" in value) {
    const data = (value as { data?: unknown }).data;
    if (data !== undefined) return data as T;
  }
  return value;
}

function isAuthTokens(value: unknown): value is ApiAuthTokens {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { token?: unknown }).token === "string" &&
    typeof (value as { tokenType?: unknown }).tokenType === "string" &&
    typeof (value as { refreshToken?: unknown }).refreshToken === "string"
  );
}

function apiErrorFromAxios(error: unknown): ApiRequestError {
  if (isAxiosError(error) && error.response) {
    const payload: unknown = error.response.data;
    const apiError = isApiError(payload) ? payload : undefined;
    return new ApiRequestError(
      apiError?.message ?? `Backend trả về lỗi HTTP ${error.response.status}.`,
      error.response.status,
      apiError?.code,
    );
  }
  if (isAxiosError(error)) {
    return new ApiRequestError(
      "Không thể kết nối tới backend. Kiểm tra API URL và trạng thái server.",
      0,
    );
  }
  throw error;
}

let refreshTask: Promise<ApiAuthTokens> | null = null;

async function refreshAuthTokens(): Promise<ApiAuthTokens> {
  if (refreshTask) return refreshTask;
  refreshTask = (async () => {
    const refreshToken = await getRefreshToken();
    if (!refreshToken || !API_BASE_URL) {
      throw new ApiRequestError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.", 401);
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/refresh`,
        { refreshToken },
        { headers: { Accept: "application/json", "Content-Type": "application/json" } },
      );
      const payload = unwrap<unknown>(response.data);
      if (!isAuthTokens(payload)) {
        throw new ApiRequestError("Backend không trả về bộ token hợp lệ khi làm mới phiên.", 502);
      }
      await setAuthTokens(payload);
      return payload;
    } catch (error) {
      throw apiErrorFromAxios(error);
    }
  })().finally(() => {
    refreshTask = null;
  });
  return refreshTask;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { skipAuth, ...requestOptions } = options;

  if (!API_BASE_URL) {
    throw new ApiRequestError(
      "Thiếu EXPO_PUBLIC_API_URL. Hãy cấu hình biến này trong file .env.",
      0,
    );
  }

  const send = async (token: string | null) => axios.request<T>({
    ...requestOptions,
    baseURL: API_BASE_URL,
    url: path,
    headers: {
      Accept: "application/json",
      ...requestOptions.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  try {
    const response = await send(skipAuth ? null : await getAccessToken());
    const payload = response.data === "" ? undefined : response.data;
    return unwrap(payload as T);
  } catch (error) {
    if (
      !skipAuth &&
      isAxiosError(error) &&
      error.response?.status === 401 &&
      path !== "/auth/refresh"
    ) {
      let tokens: ApiAuthTokens;
      try {
        tokens = await refreshAuthTokens();
      } catch (refreshError) {
        await clearAuthTokens();
        throw refreshError;
      }
      try {
        const response = await send(tokens.token);
        const payload = response.data === "" ? undefined : response.data;
        return unwrap(payload as T);
      } catch (retryError) {
        throw apiErrorFromAxios(retryError);
      }
    }
    throw apiErrorFromAxios(error);
  }
}

export function jsonBody(value: unknown): Pick<AxiosRequestConfig, "headers" | "data"> {
  return {
    headers: { "Content-Type": "application/json" },
    data: value,
  };
}
