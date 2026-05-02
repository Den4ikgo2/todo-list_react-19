import { startTransition, Suspense, use, useState, useTransition } from "react";
import {
  createUser,
  deleteUser,
  fetchUsers,
  type User,
} from "../../shared/api";

const defaultUserPromis = fetchUsers();

export function UsersPage() {
  const [usersPromise, setUsersPromise] = useState(defaultUserPromis);
  const refetchUsers = () =>
    startTransition(() => {
      setUsersPromise(fetchUsers());
    });

  return (
    <main className="container mx-auto p-10 pt-10">
      <h1 className="text-3xl font-bold underline mb-3">Users</h1>
      <CreateUserForm refetchUsers={refetchUsers} />
      <Suspense fallback={<div>Loading...</div>}>
        <UsersList usersPromise={usersPromise} refetchUsers={refetchUsers} />
      </Suspense>
    </main>
  );
}

export function CreateUserForm({ refetchUsers }: { refetchUsers: () => void }) {
  const [email, setEmail] = useState("");
  const [isPending, startTransition] = useTransition();
  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    startTransition(async () => {
      await createUser({
        email,
        id: crypto.randomUUID(),
      });

      refetchUsers();
      setEmail("");
    });
  };

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <input
        type="email"
        className="border p-2 rounded"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={isPending}
      />
      <button
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400"
        type="submit"
        disabled={isPending}
      >
        Add
      </button>
    </form>
  );
}

export function UsersList({
  usersPromise,
  refetchUsers,
}: {
  usersPromise: Promise<User[]>;
  refetchUsers: () => void;
}) {
  const users = use(usersPromise);

  return (
    <div className="flex flex-col">
      {users.map((user) => (
        <UserCard key={user.id} user={user} refetchUsers={refetchUsers} />
      ))}
    </div>
  );
}

export function UserCard({
  user,
  refetchUsers,
}: {
  user: User;
  refetchUsers: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const handleDelete = async () => {
    startTransition(async () => {
      deleteUser(user.id);
      refetchUsers();
    });
  };

  return (
    <div
      className="border p-2 m-2 rounded bg-gray-100 flex gap-2"
      key={user.id}
    >
      {user.email}
      <button
        type="button"
        className="bg-red-500 hover:bg-red-700 text-while font-bold py-2 px-4 rounded ml-auto disabled:bg-gray-400"
        disabled={isPending}
        onClick={handleDelete}
      >
        Удалить пользователя
      </button>
    </div>
  );
}
