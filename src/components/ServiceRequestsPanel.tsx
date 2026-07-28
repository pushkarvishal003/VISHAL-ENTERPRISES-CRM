import React, { useState } from "react";
import { Headphones, PlusCircle, CheckCircle, Clock, AlertCircle, Search, Filter, ShieldCheck, UserCheck, MessageSquare, Send } from "lucide-react";
import { DbState, ServiceRequestItem } from "../types";

interface ServiceRequestsPanelProps {
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
  currentUser: any;
  currentRole: string;
}

export default function ServiceRequestsPanel({
  dbState,
  onUpdateDb,
  currentUser,
  currentRole,
}: ServiceRequestsPanelProps) {
  const [activeTab, setActiveTab] = useState<"list" | "create">("list");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [hideApprovedKyc, setHideApprovedKyc] = useState(true);

  // New Request Form state
  const [requestType, setRequestType] = useState<ServiceRequestItem["type"]>("Support Request");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin update state modal
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequestItem | null>(null);
  const [updateStatus, setUpdateStatus] = useState<ServiceRequestItem["status"]>("Pending");
  const [adminNotes, setAdminNotes] = useState("");

  const isAdmin = currentRole === "admin";
  const requests = dbState.serviceRequests || [];

  // Submit new service request
  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert("Please enter a title and detailed description for your service request.");
      return;
    }

    setIsSubmitting(true);

    const requesterId = currentUser?.id || currentUser?.dsaId || "USER";
    const requesterName = currentUser?.name || currentUser?.contactPerson || currentRole.toUpperCase();
    const mobile = currentUser?.mobile || "";
    const email = currentUser?.email || "";
    const city = currentUser?.city || "";

    const newReq: ServiceRequestItem = {
      id: "SRV" + Math.floor(100000 + Math.random() * 900000),
      type: requestType,
      requesterType: currentRole as any,
      requesterId,
      requesterName,
      mobile,
      email,
      city,
      title: title.trim(),
      description: description.trim(),
      status: "Pending",
      createdAt: new Date().toLocaleString("en-IN"),
    };

    const updatedRequests = [newReq, ...requests];
    const updatedNotifications = [
      {
        id: "NOTIF_SRV_" + Date.now(),
        title: "New Service Request Submitted",
        message: `${requesterName} (${requesterId}) submitted a new '${requestType}': ${title.substring(0, 40)}...`,
        time: new Date().toLocaleString("en-IN"),
      },
      ...(dbState.notifications || []),
    ];

    onUpdateDb({
      ...dbState,
      serviceRequests: updatedRequests,
      notifications: updatedNotifications,
    });

    setIsSubmitting(false);
    setTitle("");
    setDescription("");
    setActiveTab("list");
    alert(`Service Request #${newReq.id} submitted successfully! Admin will review shortly.`);
  };

  // Update request status by Admin
  const handleSaveAdminUpdate = () => {
    if (!selectedRequest) return;

    const updatedRequests = requests.map((r) => {
      if (r.id === selectedRequest.id) {
        return {
          ...r,
          status: updateStatus,
          adminNotes: adminNotes.trim() || r.adminNotes,
          updatedAt: new Date().toLocaleString("en-IN"),
        };
      }
      return r;
    });

    const updatedNotifs = [
      {
        id: "NOTIF_SRV_UPD_" + Date.now(),
        title: `Service Request #${selectedRequest.id} Updated`,
        message: `Admin updated request status to '${updateStatus}'. ${adminNotes ? `Notes: ${adminNotes}` : ""}`,
        time: new Date().toLocaleString("en-IN"),
      },
      ...(dbState.notifications || []),
    ];

    onUpdateDb({
      ...dbState,
      serviceRequests: updatedRequests,
      notifications: updatedNotifs,
    });

    setSelectedRequest(null);
  };

  // Filter logic
  const filteredRequests = requests.filter((r) => {
    // Role filter: Admin sees all, non-admin sees only their requests
    if (!isAdmin) {
      const myId = currentUser?.id || currentUser?.dsaId;
      if (r.requesterId !== myId) return false;
    }

    // Hide registration requests if KYC is approved already
    if (hideApprovedKyc && (r.type === "DSA Registration" || r.type === "Branch Registration")) {
      if (r.requesterType === "dsa") {
        const dsaMatch = dbState.dsas.find((d) => d.dsaId === r.requesterId || d.userId === r.requesterId);
        if (dsaMatch && dsaMatch.kycStatus === "Approved") return false;
      } else if (r.requesterType === "branch") {
        const brMatch = dbState.branches.find((b) => b.id === r.requesterId || b.userId === r.requesterId);
        if (brMatch && brMatch.kycStatus === "Approved") return false;
      }
    }

    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    const matchesType = typeFilter === "ALL" || r.type === typeFilter;

    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      r.id.toLowerCase().includes(query) ||
      r.requesterName.toLowerCase().includes(query) ||
      r.requesterId.toLowerCase().includes(query) ||
      r.mobile.includes(query) ||
      r.title.toLowerCase().includes(query) ||
      r.description.toLowerCase().includes(query);

    return matchesStatus && matchesType && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white flex items-center gap-2">
            <Headphones className="w-8 h-8 text-blue-600" />
            Service Desk & Registration Requests
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {isAdmin
              ? "Manage partner registration tickets, support requests, and service updates in real-time."
              : "Submit new service requests or check approval status updated by Admin."}
          </p>
        </div>

        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl self-start md:self-auto border border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab("list")}
            className={`px-5 py-2 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
              activeTab === "list"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
            }`}
          >
            All Tickets ({filteredRequests.length})
          </button>
          {!isAdmin && (
            <button
              onClick={() => setActiveTab("create")}
              className={`px-5 py-2 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "create"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              New Request
            </button>
          )}
        </div>
      </div>

      {/* FILTER CONTROLS */}
      {activeTab === "list" && (
        <div className="glass-card p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Status Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status:</span>
              {["ALL", "Pending", "In Progress", "Completed", "Rejected"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs uppercase transition cursor-pointer ${
                    statusFilter === st
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Hide Approved Toggle */}
            <label className="flex items-center gap-2 text-xs font-bold text-gray-600 dark:text-gray-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideApprovedKyc}
                onChange={(e) => setHideApprovedKyc(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span>Hide Requests for Approved KYC Partners</span>
            </label>

            {/* Search input */}
            <div className="relative w-full lg:w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ticket #, name, mobile..."
                className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW SERVICE REQUEST FORM */}
      {activeTab === "create" && (
        <div className="glass-card p-6 max-w-2xl mx-auto space-y-5">
          <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
            <MessageSquare className="w-6 h-6 text-emerald-600" />
            Submit Service Request / Help Desk Form
          </h3>

          <form onSubmit={handleCreateRequest} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Request Category</label>
              <select
                value={requestType}
                onChange={(e) => setRequestType(e.target.value as any)}
                className="w-full text-xs font-bold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-3 outline-none"
              >
                <option value="Support Request">Support & Tech Assistance</option>
                <option value="Loan Service">Loan File Query / Disbursement Status</option>
                <option value="Document Assistance">Document Checklist Assistance</option>
                <option value="Commission Payout Request">Commission / Salary Payout Request</option>
                <option value="DSA Registration">DSA Partner Registration Query</option>
                <option value="Branch Registration">Branch Registration Query</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Subject / Title</label>
              <input
                type="text"
                placeholder="e.g. Need urgent payout clearance for Loan #LN1002"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-3 outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Detailed Description</label>
              <textarea
                placeholder="Provide full details, client name, loan ID, or specific assistance required..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-3 outline-none h-32 resize-none"
                required
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab("list")}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition shadow flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Submit Ticket
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SERVICE REQUESTS LIST */}
      {activeTab === "list" && (
        <div className="space-y-4">
          {filteredRequests.length === 0 ? (
            <div className="glass-card p-12 text-center text-gray-500 space-y-2">
              <Clock className="w-12 h-12 text-gray-300 mx-auto" />
              <p className="font-semibold text-sm">No service requests found matching your filters.</p>
              <p className="text-xs text-gray-400">
                New partner registrations or submitted support tickets will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRequests.map((req) => (
                <div
                  key={req.id}
                  className={`glass-card p-5 space-y-4 flex flex-col justify-between border-t-4 ${
                    req.status === "Completed"
                      ? "border-t-emerald-500"
                      : req.status === "In Progress"
                      ? "border-t-blue-500"
                      : req.status === "Rejected"
                      ? "border-t-rose-500"
                      : "border-t-amber-500"
                  }`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-3 mb-3">
                      <div>
                        <span className="font-mono font-extrabold text-xs text-blue-600 dark:text-blue-400 block">
                          #{req.id}
                        </span>
                        <h4 className="font-bold text-sm text-gray-900 dark:text-white mt-0.5">{req.title}</h4>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          req.status === "Completed"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : req.status === "In Progress"
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                            : req.status === "Rejected"
                            ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    {/* Meta info */}
                    <div className="bg-gray-50/80 dark:bg-gray-900/60 p-3 rounded-xl space-y-1 text-xs mb-3">
                      <div className="flex justify-between font-semibold">
                        <span className="text-gray-500">Type:</span>
                        <span className="text-gray-900 dark:text-white">{req.type}</span>
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span className="text-gray-500">Requester:</span>
                        <span className="text-blue-600 dark:text-blue-400">
                          {req.requesterName} ({req.requesterId})
                        </span>
                      </div>
                      {req.mobile && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">Mobile:</span>
                          <span className="font-mono">{req.mobile}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[11px] text-gray-400 pt-1 border-t border-gray-200/50 dark:border-gray-800/50">
                        <span>Submitted:</span>
                        <span>{req.createdAt}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 p-2.5 rounded-xl">
                      {req.description}
                    </p>

                    {/* Admin Notes */}
                    {req.adminNotes && (
                      <div className="mt-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 p-2.5 rounded-xl text-xs space-y-0.5">
                        <span className="font-bold text-blue-700 dark:text-blue-300 block text-[10px] uppercase">
                          Admin Remarks:
                        </span>
                        <p className="text-gray-800 dark:text-gray-200 italic">{req.adminNotes}</p>
                      </div>
                    )}
                  </div>

                  {/* Admin Status Action */}
                  {isAdmin && (
                    <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
                      <button
                        onClick={() => {
                          setSelectedRequest(req);
                          setUpdateStatus(req.status);
                          setAdminNotes(req.adminNotes || "");
                        }}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                      >
                        Update Status & Remarks
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ADMIN STATUS UPDATE MODAL */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                Update Ticket #{selectedRequest.id}
              </h3>
              <button onClick={() => setSelectedRequest(null)} className="text-gray-400 hover:text-gray-600 font-bold">
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-500 block mb-1">Status</label>
                <select
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value as any)}
                  className="w-full text-xs font-bold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-xl p-2.5"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 block mb-1">Admin Resolution Remarks</label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Enter resolution notes for user..."
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-xl p-2.5 h-24 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAdminUpdate}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase shadow hover:bg-blue-700"
                >
                  Save Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
