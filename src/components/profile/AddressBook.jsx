import { useEffect, useState } from "react";
import { MapPin, Plus } from "lucide-react";
import { API } from "../../API";

const input =
  "w-full min-w-0 border border-slate-200 rounded-lg px-4 py-2.5 placeholder:text-gray-400 outline-none focus:border-indigo-500";

const EMPTY_ADDRESS = {
  country: "",
  city: "",
  street: "",
  building: "",
  postalCode: "",
};

export default function AddressBook({ userId }) {
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const getAddresses = async () => {
      try {
        const response = await API.get("/auth/me");
        const user = response.data.user || response.data;
        setAddresses(user.addresses || []);
      } catch (error) {
        setNotice("Could not load your addresses right now.");
      }
    };

    getAddresses();
  }, []);

  const handleChange = (e) => {
    setNewAddress({
      ...newAddress,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddAddress = async () => {
    if (!userId) {
      return;
    }

    setSaving(true);
    setNotice("");

    try {
      const updatedAddresses = [...addresses, newAddress];
      const response = await API.patch(`/users/${userId}`, {
        addresses: updatedAddresses,
      });

      const saved = response.data?.user?.addresses || [];
      setAddresses(saved);

      if (saved.length > addresses.length) {
        setNewAddress(EMPTY_ADDRESS);
        setNotice("Address saved.");
      } else {
        setNotice("The server did not keep this address. The API accepts only username, phone and avatar on this endpoint.");
      }
    } catch (error) {
      setNotice(error.response?.data?.message || "Could not save this address.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="addresses mt-6 bg-white p-6 rounded-xl border border-slate-200">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <MapPin className="w-5 h-5 text-indigo-600" />
        Addresses
      </h2>

      {addresses.length === 0 ? (
        <p className="mt-4 text-slate-500">No addresses yet.</p>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {addresses.map((address, index) => (
            <div
              key={address._id || index}
              className="border border-slate-200 rounded-lg p-4 text-slate-600"
            >
              <p>{address.country}, {address.city}</p>
              <p>{address.street}, {address.building}</p>
              <p>{address.postalCode}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex gap-3">
        <input
          type="text"
          name="country"
          placeholder="Country"
          value={newAddress.country}
          onChange={handleChange}
          className={input}
        />
        <input
          type="text"
          name="city"
          placeholder="City"
          value={newAddress.city}
          onChange={handleChange}
          className={input}
        />
      </div>

      <div className="mt-3 flex gap-3">
        <input
          type="text"
          name="street"
          placeholder="Street"
          value={newAddress.street}
          onChange={handleChange}
          className={input}
        />
        <input
          type="text"
          name="building"
          placeholder="Building"
          value={newAddress.building}
          onChange={handleChange}
          className={input}
        />
      </div>

      <div className="mt-3">
        <input
          type="text"
          name="postalCode"
          placeholder="Postal code"
          value={newAddress.postalCode}
          onChange={handleChange}
          className={input}
        />
      </div>

      {notice ? <p className="mt-3 text-xs text-slate-500">{notice}</p> : null}

      <button
        onClick={handleAddAddress}
        disabled={saving}
        className="flex items-center gap-2 bg-indigo-600 text-white font-medium px-4 py-2 rounded-lg mt-4 hover:bg-indigo-700 disabled:opacity-60"
      >
        <Plus className="w-4 h-4" />
        {saving ? "Saving..." : "Add Address"}
      </button>
    </div>
  );
}
