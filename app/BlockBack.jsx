'use client';

import { useEffect } from "react";

export default function BlockBack() {

  useEffect(() => {
    const handleBack = () => {
      // force user back to same screen
      window.history.go(1);
    };

    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handleBack);

    return () => {
      window.removeEventListener("popstate", handleBack);
    };
  }, []);

  return null;
}
