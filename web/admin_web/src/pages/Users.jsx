import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    axios.get('https://fakestoreapi.com/users')
      .then((res) => {
        console.log("Fetched users:", res.data);
        setUsers(res.data);
      })
      .catch((err) => {
        console.error("Error fetching users:", err);
      });
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {users.length > 0 ? (
          users.map(user => (
            <div
              key={user.id}
              className="border rounded-lg overflow-hidden shadow hover:shadow-lg transition duration-300"
            >
              <div className="p-4">
                <h2 className="text-lg font-semibold">{user.name.firstname} {user.name.lastname}</h2>
                <p className="text-gray-600 text-sm">Email: {user.email}</p>
                <p className="text-gray-600 text-sm">Username: {user.username}</p>
                <p className="text-gray-600 text-sm">City: {user.address.city}</p>
              </div>
            </div>
          ))
        ) : (
          <p>No users found.</p>
        )}
      </div>
    </div>
  );
}
