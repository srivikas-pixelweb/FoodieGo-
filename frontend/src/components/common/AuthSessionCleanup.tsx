"use client";

import { useEffect } from "react";

export default function AuthSessionCleanup() {
  useEffect(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }, []);

  return null;
}
