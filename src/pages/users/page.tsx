import {
  Suspense,
  use,
  useActionState,
} from "react";
import { ErrorBoundary } from "react-error-boundary";
import { createUserAction, DeleteUserAction } from "./actions";
import type { User } from "../../shared/api";
import { useUsers } from "./use-users";


export function UsersPage() {
  const [usersPromise, refetchUsers] = useUsers()
  return (
    <main className="container mx-auto p-10 pt-10">
      <h1 className="text-3xl font-bold underline mb-3">Users</h1>
      <CreateUserForm refetchUsers={refetchUsers} />
      <ErrorBoundary
        fallbackRender={(e) => (
          <div className="text-red-500">
            Something went wrong: {JSON.stringify(e)}
          </div>
        )}
      >
        <Suspense fallback={<div>Loading...</div>}>
          <UsersList usersPromise={usersPromise} refetchUsers={refetchUsers} />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}

export function CreateUserForm({ refetchUsers }: { refetchUsers: () => void }) {
  const [state, dispatch, isPending] = useActionState(
    createUserAction({ refetchUsers }),
    { email: "" },
  );

  return (
    <form className="flex gap-2" action={dispatch}>
      <input
        name="email"
        type="email"
        className="border p-2 rounded"
        disabled={isPending}
        defaultValue={state.email}
      />
      <button
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400"
        type="submit"
        disabled={isPending}
      >
        Add
      </button>
      {state.error && <div className="text-red-500"> {state.error}</div>}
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
  const [state, handleDelete, isPending] = useActionState(
    DeleteUserAction({ id: user.id, refetchUsers }),
    {},
  );

  return (
    <div
      className="border p-2 m-2 rounded bg-gray-100 flex gap-2"
      key={user.id}
    >
      {user.email}
      <form action={handleDelete} className="ml-auto">
        <button
          className="bg-red-500 hover:bg-red-700 text-while font-bold py-2 px-4 rounded disabled:bg-gray-400"
          disabled={isPending}
        >
          Удалить пользователя
          {state.error && <div className="text-red-500">{state.error}</div>}
        </button>
      </form>
    </div>
  );
}
