import { useSystemStore } from "@/stores/systemStore";
import axios, { AxiosError } from "axios";
import { authClient } from "./auth-client";
import type { ApiErrorBody } from "./api";

export const instance = axios.create({
  baseURL: `/api`,
  withCredentials: true,
  headers: {},
});

instance.defaults.headers.common.Accept = "application/json";

instance.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error),
);

let isHandling401 = false;

instance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url;

    const exceptionUrl = url?.startsWith("/auth");

    if (status === 401 && !isHandling401 && !exceptionUrl) {
      isHandling401 = true;
      useSystemStore
        .getState()
        .showToast("세션이 만료되었습니다. 다시 로그인해주세요");

      authClient
        .signOut()
        .catch(() => {})
        .finally(() => {
          isHandling401 = false;
        });
    }

    return Promise.reject(error);
  },
);

// 뮤테이션 공통 에러 토스트. 401은 위 응답 인터셉터가 전역 처리하므로 여기선 skip.
export const toastApiError =
  (fallback: string) => (error: AxiosError<ApiErrorBody>) => {
    if (error.response?.status === 401) return;
    useSystemStore
      .getState()
      .showToast(error.response?.data?.message ?? fallback);
  };

export default instance;
