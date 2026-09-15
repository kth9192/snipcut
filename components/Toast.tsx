import React from "react";

interface ToastProps {
  toastMsg: React.ReactNode;
}

function Toast({ toastMsg }: ToastProps) {
  return (
    <div className="flex justify-center items-center bg-card text-card-foreground shadow-lg w-75 h-13 rounded fixed bottom-6 left-1/2 -translate-x-1/2 z-50 text-center px-4">
      <span className="line-clamp-2">{toastMsg}</span>
    </div>
  );
}

export default Toast;
