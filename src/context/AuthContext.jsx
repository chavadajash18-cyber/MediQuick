import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in on mount
    const loggedInUser = localStorage.getItem('currentUser');
    if (loggedInUser) {
      setUser(JSON.parse(loggedInUser));
    }
  }, []);

  const signup = async (username, email, password) => {
    // 1. Check if user already exists
    const res = await fetch(`http://localhost:5000/users`);
    const users = await res.json();
    
    if (users.find(u => u.email === email || u.username === username)) {
      throw new Error('User already exists with this email or username.');
    }

    // 2. Add user to file DB
    const newUser = { username, email, password };
    const createRes = await fetch(`http://localhost:5000/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    });

    if (!createRes.ok) throw new Error('Failed to create account.');
    const createdUser = await createRes.json();

    // 3. Save session locally (excluding password)
    const sessionUser = { id: createdUser.id, username, email };
    localStorage.setItem('currentUser', JSON.stringify(sessionUser));
    setUser(sessionUser);
  };

  const login = async (username, password) => {
    const res = await fetch(`http://localhost:5000/users?username=${username}&password=${password}`);
    const matchedUsers = await res.json();
    
    if (matchedUsers.length === 0) {
      throw new Error('Invalid username or password.');
    }

    const foundUser = matchedUsers[0];
    const sessionUser = { id: foundUser.id, username: foundUser.username, email: foundUser.email };
    
    localStorage.setItem('currentUser', JSON.stringify(sessionUser));
    setUser(sessionUser);
  };

  const logout = () => {
    localStorage.removeItem('currentUser');
    setUser(null);
  };

  const resetPassword = async (username, newPassword) => {
    // Note: In json-server, we need the user's ID to PUT/PATCH
    const res = await fetch(`http://localhost:5000/users?username=${username}`);
    const matchedUsers = await res.json();
    
    if (matchedUsers.length === 0) {
      throw new Error('User not found.');
    }

    const userToUpdate = matchedUsers[0];

    // Update password using PATCH
    const updateRes = await fetch(`http://localhost:5000/users/${userToUpdate.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: newPassword })
    });

    if (!updateRes.ok) throw new Error('Failed to reset password.');
  };

  const updateProfile = async (userId, updatedData) => {
    const res = await fetch(`http://localhost:5000/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    });
    
    if (!res.ok) throw new Error('Failed to update profile.');
    
    const updatedUser = await res.json();
    
    const sessionUser = { 
      id: updatedUser.id, 
      username: updatedUser.username, 
      email: updatedUser.email,
      name: updatedUser.name,
      gender: updatedUser.gender,
      age: updatedUser.age,
      bloodGroup: updatedUser.bloodGroup,
      contactNumber: updatedUser.contactNumber
    };
    localStorage.setItem('currentUser', JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, resetPassword, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

