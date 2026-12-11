import { createContext, useContext, useEffect, useState } from "react";
import fetchCustom from "../utils/fetch_custom";
import { useAuth } from "./auth_context";

const UsersContext = createContext(null);

export function UsersProvider({ children }) {
  const [users, setUsers] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { isAuth } = useAuth();

  useEffect(() => {
    fetchCustom("users", true)
      .then((response) => response.json())
      .then((data) => {
        setUsers(data);
        setUsers((prevUsers) => {
          if (!isAuth) return;
          return prevUsers.map((user) => {
            return {
              ...user,
              allPosts: [
                ...user.posts,
                ...user.following.map((user) => user.posts).flat(),
              ],
            };
          });
        });
      })
      .finally(() => setIsLoading(false));
  }, [isAuth]);

  return <UsersContext value={{ users, isLoading }}>{children}</UsersContext>;
}

export function useUsers() {
  return useContext(UsersContext);
}
