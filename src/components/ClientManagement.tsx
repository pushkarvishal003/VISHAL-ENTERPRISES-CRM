import React, { useState } from "react";
import { Users, Search, UserPlus, Trash2, Edit, Sparkles, AlertCircle } from "lucide-react";
import { Client, DbState } from "../types";
import { loanTypes } from "../data/banks";

interface ClientManagementProps {
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
}

export default function ClientManagement({ dbState, onUpdateDb }: ClientManagementProps) {
  const [tab, setTab] = useState<"add" | "list">("add");
  const [searchQuery, setSearchQuery] = useState("");

  // Form State
  const [clientId, setClientId] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [pan, setPan] = useState("");
  const [city, setCity] = useState("");
  const [selectedLoanType, setSelectedLoanType] = useState("Personal Loan");
  const [photoData, setPhotoData] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setPhotoData(uploadEvent.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !mobile.trim()) {
      alert("Name and Mobile Number are required!");
      return;
    }

    const updatedClients = [...dbState.clients];
    
    if (clientId) {
      // Edit mode
      const idx = updatedClients.findIndex(c => c.id === clientId);
      if (idx !== -1) {
        updatedClients[idx] = {
          id: clientId,
          name: name.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          pan: pan.trim().toUpperCase(),
          city: city.trim(),
          loanType: selectedLoanType,
          photoData
        };
        setSuccessMsg("Customer profile updated successfully!");
      }
    } else {
      // New profile creation
      const newClient: Client = {
        id: "CL" + Math.floor(1000 + Math.random() * 9000),
        name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        pan: pan.trim().toUpperCase(),
        city: city.trim(),
        loanType: selectedLoanType,
        photoData
      };
      updatedClients.push(newClient);
      
      // Auto-push notification
      const updatedNotifications = [
        {
          id: "NOTIF" + Date.now(),
          title: "New Customer Added",
          message: `Customer profile for ${newClient.name} (${newClient.loanType}) has been successfully compiled into CRM.`,
          time: new Date().toLocaleString("en-IN")
        },
        ...dbState.notifications
      ];
      
      dbState.notifications = updatedNotifications;
      setSuccessMsg(`New customer profile registered with ID: ${newClient.id}`);
    }

    const newDb = { ...dbState, clients: updatedClients };
    onUpdateDb(newDb);

    // Reset Form
    setClientId("");
    setName("");
    setMobile("");
    setEmail("");
    setPan("");
    setCity("");
    setSelectedLoanType("Personal Loan");
    setPhotoData("");

    setTimeout(() => {
      setSuccessMsg("");
    }, 5000);
  };

  const handleEditTrigger = (c: Client) => {
    setClientId(c.id);
    setName(c.name);
    setMobile(c.mobile);
    setEmail(c.email);
    setPan(c.pan);
    setCity(c.city);
    setSelectedLoanType(c.loanType);
    setPhotoData(c.photoData || "");
    setTab("add");
    setSuccessMsg("Editing customer record...");
  };

  const handleDeleteClient = (id: string) => {
    const filtered = dbState.clients.filter(c => c.id !== id);
    onUpdateDb({ ...dbState, clients: filtered });
    setConfirmDeleteId(null);
    setSuccessMsg("Customer deleted successfully!");
    setTimeout(() => {
      setSuccessMsg("");
    }, 3000);
  };

  const filteredClients = dbState.clients.filter(c => {
    const s = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(s) ||
      c.mobile.includes(s) ||
      c.pan.toLowerCase().includes(s) ||
      c.city.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-8 h-8 text-blue-600" />
            Client Management
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Create, query, edit, and audit client profiles.</p>
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl w-fit">
        <button
          onClick={() => setTab("add")}
          className={`py-2 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
            tab === "add" ? "bg-blue-600 text-white shadow" : "text-gray-500 hover:text-gray-800"
          }`}
        >
          {clientId ? "Edit Profile" : "Register Profile"}
        </button>
        <button
          onClick={() => setTab("list")}
          className={`py-2 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
            tab === "list" ? "bg-blue-600 text-white shadow" : "text-gray-500 hover:text-gray-800"
          }`}
        >
          Client Search Directory ({dbState.clients.length})
        </button>
      </div>

      {successMsg && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-400 rounded-xl p-3 flex items-start gap-2 text-sm font-semibold">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {tab === "add" && (
        <div className="glass-card p-6">
          <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white mb-4">
            {clientId ? `Editing Profile ID: ${clientId}` : "New Client Onboarding"}
          </h3>
          <form onSubmit={handleSaveClient} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Full Legal Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Chandra Prasad"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-white text-gray-900 rounded-xl p-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Mobile Number (10-Digit)</label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Email Address (Optional)</label>
                <input
                  type="email"
                  placeholder="e.g. ramesh@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950"
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">PAN Number (10-Digit Alphanumeric)</label>
                <input
                  type="text"
                  placeholder="e.g. ABCDE1234F"
                  maxLength={10}
                  value={pan}
                  onChange={(e) => setPan(e.target.value.toUpperCase())}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 font-mono tracking-wider"
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">City Location</label>
                <input
                  type="text"
                  placeholder="e.g. Lucknow, UP"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950"
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Loan Type Requested</label>
                <select
                  value={selectedLoanType}
                  onChange={(e) => setSelectedLoanType(e.target.value)}
                  className="w-full text-sm border border-gray-200 bg-white text-gray-900 rounded-xl p-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 font-semibold shadow-sm"
                >
                  {Object.keys(loanTypes).map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="field md:col-span-2">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Upload Profile Photo / Biometric (Image Base64)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 file:cursor-pointer"
                />
                {photoData && (
                  <div className="mt-3">
                    <span className="text-[11px] font-bold text-gray-400 block mb-1">Attached Image Capture</span>
                    <img src={photoData} alt="Client preview" className="w-24 h-24 object-cover rounded-xl border border-gray-200 dark:border-gray-700" />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm tracking-wide transition shadow-lg shadow-blue-600/10 cursor-pointer"
            >
              {clientId ? "Apply and Save Changes" : "Register Onboarded Client"}
            </button>
          </form>
        </div>
      )}

      {tab === "list" && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search clients dynamically by Name, Mobile, PAN Card, or City..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl py-3 pl-12 pr-4 text-sm text-gray-800 dark:text-white placeholder-gray-400 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredClients.map((c) => (
              <div key={c.id} className="glass-card p-5 space-y-4 flex flex-col justify-between">
                <div className="flex items-start gap-4">
                  {c.photoData ? (
                    <img src={c.photoData} alt={c.name} className="w-16 h-16 object-cover rounded-xl shrink-0 border border-gray-200 dark:border-gray-700" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 dark:text-gray-500 font-display font-extrabold text-lg shrink-0 border border-gray-200/50 dark:border-gray-700/50">
                      {c.name.substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="space-y-1 overflow-hidden">
                    <h4 className="font-display font-bold text-base text-gray-800 dark:text-white truncate">{c.name}</h4>
                    <p className="text-xs text-gray-500 font-semibold">{c.city || "No City Details"}</p>
                    <p className="text-xs text-gray-400 font-medium">Mobile: {c.mobile} | Email: {c.email || "N/A"}</p>
                    <p className="text-xs font-mono text-gray-500 uppercase">PAN: {c.pan || "N/A"}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/50">
                        {c.loanType}
                      </span>
                    </div>

                    {c.referredByType && (
                      <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 space-y-1 text-left">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-extrabold uppercase text-amber-800 dark:text-amber-300 flex items-center gap-1">
                            🔗 Referred By: {c.referredByType === "staff" ? "Staff Employee" : "DSA Partner"}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 rounded">
                            ID: {c.referredById}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                          Name: {c.referredByName || c.referredById}
                        </p>
                        {c.referralDate && (
                          <p className="text-[10px] text-gray-500 font-medium">
                            Referral Date: {c.referralDate}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex gap-1.5 items-center">
                    {confirmDeleteId === c.id ? (
                      <div className="flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/40 p-1 px-2 rounded-xl border border-rose-200 dark:border-rose-900 animate-pulse">
                        <span className="text-[10px] font-bold text-rose-700 dark:text-rose-400">Sure?</span>
                        <button
                          onClick={() => handleDeleteClient(c.id)}
                          className="text-[10px] font-bold bg-rose-600 text-white px-2 py-0.5 rounded hover:bg-rose-700 cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[10px] font-bold text-gray-500 hover:underline px-1 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEditTrigger(c)}
                          className="p-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-xl cursor-pointer"
                          title="Edit Customer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(c.id)}
                          className="p-2 text-gray-500 hover:text-rose-600 dark:hover:text-rose-400 transition hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl cursor-pointer"
                          title="Delete Customer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredClients.length === 0 && (
              <div className="col-span-full bg-gray-50 dark:bg-gray-900/30 text-center py-10 rounded-2xl border border-gray-100 dark:border-gray-800">
                <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <span className="text-sm font-semibold text-gray-500">No customer records matching search parameters.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
