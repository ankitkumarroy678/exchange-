import { api } from "@/lib/api";
import { useAuthStore, type User } from "@/store/useAuthStore";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

async function fetchCurrentUser(): Promise<User | null> {
  try {
    const { data } = await api.get("/auth/me", {
      headers: {
        Authorization: localStorage.getItem("accessToken"),
      },
    });
    return data.user;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      try {
        const { data } = await api.post(
          "/auth/refresh",
          {},
          { withCredentials: true },
        );

        const newAccessToken = `Bearer ${data.token}`;

        localStorage.setItem("accessToken", newAccessToken);

        const response = await api.get("/auth/me", {
          headers: {
            Authorization: newAccessToken,
          },
        });

        return response.data.user;
      } catch (refreshError) {
        if (
          axios.isAxiosError(refreshError) &&
          refreshError.response?.status === 401
        ) {
          localStorage.removeItem("accessToken");
          return null;
        }
        throw refreshError;
      }
    }

    throw err;
  }
}

export function useSession() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const { isPending, error, refetch } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      return currentUser;
    },
    staleTime: Infinity,
    retry: false,
  });
  return { user, isPending, error, refetch };
}
