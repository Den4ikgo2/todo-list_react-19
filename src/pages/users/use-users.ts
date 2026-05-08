import { startTransition, useState } from "react";
import { fetchUsers } from "../../shared/api";

const defaultUserPromis = fetchUsers();

export function useUsers() {
  const [usersPromise, setUsersPromise] = useState(defaultUserPromis);
  const refetchUsers = () =>
    startTransition(() => setUsersPromise(fetchUsers()));
  return [usersPromise, refetchUsers] as const
}
