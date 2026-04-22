"use client";

import { useEffect, useMemo, useState } from "react";
import {
	ChevronDown,
	Loader2,
	Mail,
	Phone,
	Plus,
	RefreshCw,
	Search,
	Settings2,
	Trash2,
	X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";
import { api, fetchApi } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const getUserInitials = (name = "") =>
	name
		.split(" ")
		.filter(Boolean)
		.map((part) => part[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();

const statusStyles = {
	Pending: "bg-zinc-500/10 text-zinc-300 border-zinc-500/20",
	Paid: "bg-lime-500/10 text-lime-400 border-lime-500/20",
	Due: "bg-amber-500/10 text-amber-400 border-amber-500/20",
	Overdue: "bg-red-500/10 text-red-400 border-red-500/20"
};

const membershipStyles = {
	Unassigned: "bg-zinc-500/10 text-zinc-300 border-zinc-500/20",
	Basic: "bg-blue-500/10 text-blue-400 border-blue-500/20",
	Premium: "bg-purple-500/10 text-purple-400 border-purple-500/20"
};

const membershipOptions = [
	{ id: "unassigned", label: "Unassigned" },
	{ id: "basic", label: "Basic" },
	{ id: "premium", label: "Premium" }
];

const feeStatusOptions = ["Pending", "Paid", "Due", "Overdue"];

export function AdminClients() {
	const [clientList, setClientList] = useState([]);
	const [isLoadingClients, setIsLoadingClients] = useState(true);
	const [pageError, setPageError] = useState("");
	const [flashMessage, setFlashMessage] = useState("");
	const [searchQuery, setSearchQuery] = useState("");
	const [filterStatus, setFilterStatus] = useState("all");
	const [showFilters, setShowFilters] = useState(false);
	const [deleteModal, setDeleteModal] = useState({
		open: false,
		client: null
	});
	const [manageModal, setManageModal] = useState({
		open: false,
		client: null
	});
	const [manageForm, setManageForm] = useState({
		planId: "basic",
		status: "Due"
	});
	const [isDeleting, setIsDeleting] = useState(false);
	const [isUpdatingMembership, setIsUpdatingMembership] = useState(false);
	const [showAddModal, setShowAddModal] = useState(false);
	const [isAdding, setIsAdding] = useState(false);
	const [addError, setAddError] = useState("");
	const [newClient, setNewClient] = useState({
		name: "",
		email: "",
		phone: "",
		membershipType: "unassigned",
		membershipStatus: "Pending"
	});

	const fetchClients = async () => {
		setIsLoadingClients(true);
		setPageError("");

		const result = await fetchApi(api.clients);

		if (result.success && result.data?.clients) {
			setClientList(result.data.clients);
		} else {
			setPageError(result.error || "Failed to load clients.");
		}

		setIsLoadingClients(false);
	};

	useEffect(() => {
		fetchClients();
	}, []);

	const filteredClients = useMemo(() => {
		return clientList.filter((client) => {
			const query = searchQuery.toLowerCase();
			const matchesSearch =
				client.name.toLowerCase().includes(query) ||
				client.email.toLowerCase().includes(query) ||
				client.phone.toLowerCase().includes(query);
			const matchesStatus =
				filterStatus === "all" ||
				client.membership.status.toLowerCase() === filterStatus;

			return matchesSearch && matchesStatus;
		});
	}, [clientList, filterStatus, searchQuery]);

	const handleDeleteClient = async () => {
		if (!deleteModal.client) {
			return;
		}

		setIsDeleting(true);
		const result = await fetchApi(api.clientById(deleteModal.client.id), {
			method: "DELETE"
		});

		if (result.success) {
			setClientList((prev) =>
				prev.filter((client) => client.id !== deleteModal.client.id)
			);
			setFlashMessage(result.data?.message || "Client deleted successfully.");
		}

		setIsDeleting(false);
		setDeleteModal({
			open: false,
			client: null
		});
	};

	const handleAddClient = async (event) => {
		event.preventDefault();
		setIsAdding(true);
		setAddError("");
		setFlashMessage("");

		const result = await fetchApi(api.clients, {
			method: "POST",
			body: JSON.stringify(newClient)
		});

		if (result.success && result.data?.client) {
			setClientList((prev) => [result.data.client, ...prev]);
			setFlashMessage(
				`Client created successfully. Temporary password: ${result.data.temporaryPassword}`
			);
			setNewClient({
				name: "",
				email: "",
				phone: "",
				membershipType: "unassigned",
				membershipStatus: "Pending"
			});
			setShowAddModal(false);
		} else {
			setAddError(result.error || "Failed to add client.");
		}

		setIsAdding(false);
	};

	const openManageModal = (client) => {
		setManageModal({
			open: true,
			client
		});
		setManageForm({
			planId: client.membership.type.toLowerCase(),
			status: client.membership.status
		});
	};

	const handleUpdateMembership = async (event) => {
		event.preventDefault();

		if (!manageModal.client) {
			return;
		}

		setIsUpdatingMembership(true);
		setPageError("");
		setFlashMessage("");

		const result = await fetchApi(api.membershipByUser(manageModal.client.id), {
			method: "PUT",
			body: JSON.stringify(manageForm)
		});

		if (result.success && result.data?.membership) {
			setClientList((prev) =>
				prev.map((client) =>
					client.id === manageModal.client.id
						? {
								...client,
								membership: result.data.membership
							}
						: client
				)
			);
			setFlashMessage(
				result.data.message || "Membership and fee status updated successfully."
			);
			setManageModal({
				open: false,
				client: null
			});
		} else {
			setPageError(result.error || "Failed to update membership.");
		}

		setIsUpdatingMembership(false);
	};

	if (isLoadingClients) {
		return <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="size-8 text-lime-400 animate-spin" />
          <p className="text-zinc-400">Loading clients...</p>
        </div>
      </div>;
	}

	return <div className="space-y-6">
      {pageError && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {pageError}
        </div>}

      {flashMessage && <div className="p-4 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 text-sm">
          {flashMessage}
        </div>}

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-zinc-500" />
          <input type="text" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search clients by name, email, or phone..." className={cn("w-full h-12 pl-12 pr-4 rounded-xl bg-zinc-900 border border-zinc-800", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20", "transition-all")} />
        </div>

        <div className="flex gap-3">
          <Button onClick={fetchClients} variant="outline" className="h-12 px-4 rounded-xl border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-700">
            <RefreshCw className="size-4" />
          </Button>

          <Button onClick={() => setShowFilters((prev) => !prev)} variant="outline" className={cn("h-12 px-4 rounded-xl border-zinc-800 bg-zinc-900", "hover:bg-zinc-800 hover:border-zinc-700", showFilters && "border-lime-500/50 bg-lime-500/10")}>
            Fee Status
            <ChevronDown className={cn("size-4 ml-2 transition-transform", showFilters && "rotate-180")} />
          </Button>

          <Button onClick={() => setShowAddModal(true)} className={cn("h-12 px-5 rounded-xl font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400", "shadow-lg shadow-lime-500/25")}>
            <Plus className="size-5 mr-2" />
            Add Client
          </Button>
        </div>
      </div>

      {showFilters && <div className="flex flex-wrap gap-2 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
          {["all", "pending", "paid", "due", "overdue"].map((status) => <button key={status} onClick={() => setFilterStatus(status)} className={cn("px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all", filterStatus === status ? "bg-lime-500/20 text-lime-400 border border-lime-500/30" : "bg-zinc-800 text-zinc-400 border border-zinc-700 hover:border-zinc-600")}>
              {status}
            </button>)}
        </div>}

      <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 text-sm text-zinc-400">
        Membership plans and fee status are controlled only by authorized management accounts.
      </div>

      <p className="text-sm text-zinc-400">
        Showing <span className="text-white font-medium">{filteredClients.length}</span> of{" "}
        <span className="text-white font-medium">{clientList.length}</span> clients
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredClients.map((client) => <div key={client.id} className={cn("group p-5 rounded-2xl bg-zinc-900/50 border border-zinc-800", "hover:border-zinc-700 hover:bg-zinc-900 transition-all")}>
            <div className="flex items-start gap-4">
              <Avatar className="size-14 rounded-xl border border-lime-500/20">
                <AvatarImage src={client.avatar} alt={client.name} className="rounded-xl" />
                <AvatarFallback className="rounded-xl bg-gradient-to-br from-lime-400/20 to-lime-500/10 border border-lime-500/20 font-heading text-xl font-bold text-lime-400">
                  {getUserInitials(client.name)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-white truncate">
                      {client.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className={cn("px-2 py-0.5 rounded text-xs font-medium border", statusStyles[client.membership.status] || statusStyles.Pending)}>
                        {client.membership.status}
                      </span>
                      <span className={cn("px-2 py-0.5 rounded text-xs font-medium border", membershipStyles[client.membership.type] || membershipStyles.Unassigned)}>
                        {client.membership.type}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button onClick={() => openManageModal(client)} className="p-2 rounded-lg text-zinc-500 hover:text-lime-400 hover:bg-lime-500/10 transition-all">
                      <Settings2 className="size-4" />
                    </button>
                    <button onClick={() => setDeleteModal({
								open: true,
								client
							})} className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 mt-4 text-sm">
                  <a href={`mailto:${client.email}`} className="flex items-center gap-2 text-zinc-400 hover:text-lime-400 transition-colors">
                    <Mail className="size-4" />
                    <span className="truncate">{client.email}</span>
                  </a>
                  <a href={`tel:${client.phone}`} className="flex items-center gap-2 text-zinc-400 hover:text-lime-400 transition-colors">
                    <Phone className="size-4" />
                    {client.phone}
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-zinc-800">
                  <div>
                    <p className="text-xs text-zinc-500">Monthly Fee</p>
                    <p className="text-sm text-white font-medium">
                      {formatCurrency(client.membership.price)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Renewal</p>
                    <p className="text-sm text-zinc-300">
                      {formatDate(client.membership.expiryDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Joined</p>
                    <p className="text-sm text-zinc-300">
                      {formatDate(client.joinDate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>)}
      </div>

      {filteredClients.length === 0 && !pageError && <div className="text-center py-12">
          <Search className="size-12 text-zinc-600 mx-auto mb-4" />
          <p className="text-zinc-400">No clients found</p>
        </div>}

      <ConfirmDeleteModal open={deleteModal.open} onOpenChange={(open) => setDeleteModal({
			open,
			client: open ? deleteModal.client : null
		})} onConfirm={handleDeleteClient} itemType="client" itemName={deleteModal.client?.name} isLoading={isDeleting} />

      {manageModal.open && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => !isUpdatingMembership && setManageModal({
					open: false,
					client: null
				})} />

          <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-400" />

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-heading text-xl font-bold text-white">Manage Membership</h3>
                <button onClick={() => !isUpdatingMembership && setManageModal({
								open: false,
								client: null
							})} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
                  <X className="size-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateMembership} className="space-y-4">
                <div className="p-3 rounded-xl bg-zinc-800/80 border border-zinc-700">
                  <p className="text-sm font-medium text-white">
                    {manageModal.client?.name}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    {manageModal.client?.email}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Membership Plan</label>
                  <select value={manageForm.planId} onChange={(event) => setManageForm((prev) => ({
								...prev,
								planId: event.target.value
							}))} className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")}>
                    {membershipOptions.map((option) => <option key={option.id} value={option.id}>
                        {option.label}
                      </option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Fee Status</label>
                  <select value={manageForm.status} onChange={(event) => setManageForm((prev) => ({
								...prev,
								status: event.target.value
							}))} className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")}>
                    {feeStatusOptions.map((status) => <option key={status} value={status}>
                        {status}
                      </option>)}
                  </select>
                </div>

                <div className="p-3 rounded-xl bg-zinc-800/80 border border-zinc-700 text-sm text-zinc-400">
                  Users cannot choose their own membership. This is controlled only by management roles.
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" onClick={() => setManageModal({
								open: false,
								client: null
							})} disabled={isUpdatingMembership} variant="outline" className="flex-1 h-12 rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isUpdatingMembership} className={cn("flex-1 h-12 rounded-xl font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400")}>
                    {isUpdatingMembership ? "Saving..." : "Save"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>}

      {showAddModal && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => !isAdding && setShowAddModal(false)} />

          <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-400" />

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-heading text-xl font-bold text-white">Add New Client</h3>
                <button onClick={() => !isAdding && setShowAddModal(false)} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
                  <X className="size-5" />
                </button>
              </div>

              {addError && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {addError}
                </div>}

              <form onSubmit={handleAddClient} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Full Name</label>
                  <input type="text" value={newClient.name} onChange={(event) => setNewClient((prev) => ({
								...prev,
								name: event.target.value
							}))} required className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Email Address</label>
                  <input type="email" value={newClient.email} onChange={(event) => setNewClient((prev) => ({
								...prev,
								email: event.target.value
							}))} required className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Phone Number</label>
                  <input type="tel" value={newClient.phone} onChange={(event) => setNewClient((prev) => ({
								...prev,
								phone: event.target.value
							}))} required className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Membership Plan</label>
                  <select value={newClient.membershipType} onChange={(event) => setNewClient((prev) => ({
								...prev,
								membershipType: event.target.value
							}))} className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")}>
                    {membershipOptions.map((option) => <option key={option.id} value={option.id}>
                        {option.label}
                      </option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Fee Status</label>
                  <select value={newClient.membershipStatus} onChange={(event) => setNewClient((prev) => ({
								...prev,
								membershipStatus: event.target.value
							}))} className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")}>
                    {feeStatusOptions.map((status) => <option key={status} value={status}>
                        {status}
                      </option>)}
                  </select>
                </div>

                <div className="p-3 rounded-xl bg-zinc-800/80 border border-zinc-700 text-sm text-zinc-400">
                  Membership and fee status are assigned only by authorized management accounts.
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" onClick={() => setShowAddModal(false)} disabled={isAdding} variant="outline" className="flex-1 h-12 rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isAdding} className={cn("flex-1 h-12 rounded-xl font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400", "disabled:opacity-50")}>
                    {isAdding ? <>
                        <Loader2 className="size-4 mr-2 animate-spin" />
                        Adding...
                      </> : <>
                        <Plus className="size-4 mr-2" />
                        Add Client
                      </>}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>}
    </div>;
}
