// src/components/Navbar.tsx
import { useLogout } from "@/hooks/useAuth";
import { useSession } from "@/hooks/useSession";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import axios from "axios";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";

export default function Navbar() {
  const { user, isPending } = useSession();

  const logout = useLogout();

  return (
    <header className="border-b border-zinc-800">
      <nav className="shell flex min-h-16 flex-wrap items-center gap-5 py-3">
        <Link to="/" className="text-xl font-bold tracking-tight">
          Exchange<span className="text-lime-300">.</span>
        </Link>

        <Link to="/" className="nav-link">
          Home
        </Link>
        <NavLink
          to="/stocks"
          className={({ isActive }) =>
            isActive ? "nav-link text-white font-bold" : "nav-link"
          }
        >
          Stocks
        </NavLink>

        <div className="ml-auto flex flex-wrap items-center gap-4">
          {isPending ? (
            <span className="nav-link">Cheking session...</span>
          ) : user ? (
            <>
              <Link to="/profile" className="nav-link">
                {user.username}
              </Link>
              <button onClick={() => logout.mutate()}>
                {logout.isPending ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/signup" className="btn-primary">
                Signup
              </Link>
            </>
          )}
        </div>
      </nav>

      {logout.isError && (
        <p role="alert" className="shell error pb-3">
          {logout.error.message}
        </p>
      )}
    </header>
  );
}
