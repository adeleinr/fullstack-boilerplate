"use client";

import { useQuery, useMutation } from "@apollo/client/react";
import { useState } from "react";
import {
  GetUsersDocument,
  AddUserDocument,
  DeleteUserDocument,
  AddStickynotesDocument,
  DeleteStickynoteDocument,
} from "@/graphql/generated/graphql";

export default function Home() {
  const { data, loading, error, refetch } = useQuery(GetUsersDocument);
  const [addUser] = useMutation(AddUserDocument);
  const [deleteUser] = useMutation(DeleteUserDocument);
  const [addStickynote] = useMutation(AddStickynotesDocument);
  const [deleteStickynote] = useMutation(DeleteStickynoteDocument);
  const [newUserName, setNewUserName] = useState("");
  const [newNoteText, setNewNoteText] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  if (loading) return <p className="p-8 text-gray-500">Loading...</p>;
  if (error) return <p className="p-8 text-red-500">Error: {error.message}</p>;

  const handleAddUser = async () => {
    if (!newUserName.trim()) return;
    await addUser({ variables: { name: newUserName } });
    setNewUserName("");
    refetch();
  };

  const handleDeleteUser = async (userId: number) => {
    await deleteUser({ variables: { userId } });
    refetch();
  };

  const handleAddStickynote = async () => {
    if (!newNoteText.trim() || selectedUserId === null) return;
    await addStickynote({
      variables: { text: newNoteText, userId: selectedUserId },
    });
    setNewNoteText("");
    refetch();
  };

  const handleDeleteStickynote = async (stickynoteId: number) => {
    await deleteStickynote({ variables: { stickynoteId } });
    refetch();
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold mb-8">StickyNotes Dashboard</h1>

      <section className="mb-8 p-6 bg-white rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Add User</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
            placeholder="User name"
            className="border rounded px-3 py-2 flex-1"
          />
          <button
            onClick={handleAddUser}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Add User
          </button>
        </div>
      </section>

      <section className="mb-8 p-6 bg-white rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Add Sticky Note</h2>
        <div className="flex gap-2">
          <select
            value={selectedUserId ?? ""}
            onChange={(e) => setSelectedUserId(Number(e.target.value))}
            className="border rounded px-3 py-2"
          >
            <option value="" disabled>
              Select user
            </option>
            {data?.users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
            placeholder="Note text"
            className="border rounded px-3 py-2 flex-1"
          />
          <button
            onClick={handleAddStickynote}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add Note
          </button>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data?.users.map((user) => (
          <div key={user.id} className="p-6 bg-white rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">{user.name}</h3>
              <button
                onClick={() => handleDeleteUser(user.id)}
                className="text-red-500 hover:text-red-700 text-sm"
              >
                Delete
              </button>
            </div>
            {user.stickynotes && user.stickynotes.length > 0 ? (
              <ul className="space-y-2">
                {user.stickynotes.map((note) => (
                  <li
                    key={note.id}
                    className="bg-yellow-100 p-3 rounded flex justify-between items-start"
                  >
                    <div>
                      <p className="text-sm">{note.text}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {note.createdDatetime}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteStickynote(note.id)}
                      className="text-red-400 hover:text-red-600 text-xs ml-2"
                    >
                      x
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400 text-sm">No sticky notes yet.</p>
            )}
          </div>
        ))}
      </section>
    </main>
  );
}