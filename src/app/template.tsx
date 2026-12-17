"use client";

import { useEffect, useState } from "react";

export default function Template({
  children,
}: {
  children: React.ReactNode;
}) {
  const [entering, setEntering] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setEntering(false), 350);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className={`auth-page-transition ${
        entering ? "auth-page-enter" : ""
      }`}
    >
      {children}
    </div>
  );
}
