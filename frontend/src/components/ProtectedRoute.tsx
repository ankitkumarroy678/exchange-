import { useSession } from "@/hooks/useSession";

import React, { type ReactNode } from "react";
import { Navigate } from "react-router";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isPending, error, refetch } = useSession();
  if (isPending) {
    return <p>Checking session...</p>;
  }

  if (error) {
    return (
      <div>
        <p role="alert" className="error">
          {error.message}
        </p>
        <button className="btn-secondary mt-4" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
