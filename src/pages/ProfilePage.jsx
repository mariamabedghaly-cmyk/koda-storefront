
import { useEffect, useState } from "react";
import axios from "axios";
import { CircleUser, Lock, Mail, Phone } from "lucide-react";
import AddressBook from "../components/profile/AddressBook";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://e-commerce-api-3wara.vercel.app";

export default function ProfilePage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          `${API_BASE_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser(response.data.user);
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    getProfile();
  }, []);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-800">My Profile</h2>

      <div className="info mt-4 bg-white p-6 rounded-xl border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
            <CircleUser />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              {user?.username || "Loading..."}
            </h2>
            <p className="text-slate-500">{user?.email}</p>
            <p className="text-sm text-indigo-600">{user?.role}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 text-slate-600">
          <p className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-slate-400" />
            {user?.email}
          </p>
          <p className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-slate-400" />
            {user?.phone}
          </p>
        </div>

        <button className="border border-indigo-600 text-indigo-600 font-medium px-4 py-2 rounded-lg mt-6 hover:bg-indigo-50">
          Edit Profile
        </button>
      </div>

      <AddressBook userId={user?._id} />

      <div className="change-passwords mt-6 bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
          <Lock className="w-5 h-5 text-indigo-600" />
          Change Password
        </h2>
        <button className="border border-indigo-600 text-indigo-600 font-medium px-4 py-2 rounded-lg mt-4 hover:bg-indigo-50">
          Change Password
        </button>
      </div>

      <button
        onClick={() => {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }}
        className="bg-red-500 text-white font-medium px-4 py-2 rounded-lg mt-6 w-full hover:bg-red-600"
      >
        Logout
      </button>
    </div>
  );
}
