"use client";

import useAlert from "@/hooks/useAlert";
import React from "react";
import Toast from "./Toast";
import { systemStore } from "@/stores/systemStore";

function GlobalToast() {
  const { visible } = useAlert();
  const { toastMsg } = systemStore();

  return visible ? <Toast toastMsg={toastMsg} /> : null;
}

export default GlobalToast;
