import { systemStore } from "@/stores/systemStore";
import axios, { AxiosError } from "axios";
import { authClient } from "./authClient";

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
      systemStore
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

export default instance;
