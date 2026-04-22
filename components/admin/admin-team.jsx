"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { api, fetchApi } from "@/lib/api";
import { formatDate } from "@/lib/formatters";
import { useSessionUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const roleStyles = {
	superadmin: "bg-red-500/10 text-red-400 border-red-500/20",
	owner: "bg-blue-500/10 text-blue-400 border-blue-500/20",
	admin: "bg-lime-500/10 text-lime-400 border-lime-500/20",
	user: "bg-zinc-500/10 text-zinc-300 border-zinc-500/20"
};

const getUserInitials = (name = "") =>
	name
		.split(" ")
		.filter(Boolean)
		.map((part) => part[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();

const upsertStaffMember = (members, user) => {
	const remainingMembers = members.filter((member) => member.id !== user.id);

	if (user.role === "user") {
		return remainingMembers;
	}

	return [user, ...remainingMembers];
};

const upsertCandidate = (users, user) => {
	const remainingUsers = users.filter((candidate) => candidate.id !== user.id);

	if (user.role !== "user") {
		return remainingUsers;
	}

	return [user, ...remainingUsers];
};

export function AdminTeam() {
	const currentUser = useSessionUser();
	const [staffList, setStaffList] = useState([]);
	const [staffCandidates, setStaffCandidates] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);
	const [error, setError] = useState("");
	const [message, setMessage] = useState("");
	const [showAddModal, setShowAddModal] = useState(false);
	const [candidateQuery, setCandidateQuery] = useState("");
	const [isUpdatingRole, setIsUpdatingRole] = useState("");

	const roleOptions = useMemo(() => {
		if (currentUser?.role === "superadmin") {
			return ["owner", "admin", "user"];
		}

		if (currentUser?.role === "owner") {
			return ["admin", "user"];
		}

		return [];
	}, [currentUser?.role]);

	const canManageRoles = roleOptions.length > 0;

	const filteredCandidates = useMemo(() => {
		const normalizedQuery = candidateQuery.trim().toLowerCase();

		if (!normalizedQuery) {
			return staffCandidates;
		}

		return staffCandidates.filter((candidate) =>
			[candidate.name, candidate.email, candidate.phone].some((value) =>
				value?.toLowerCase().includes(normalizedQuery)
			)
		);
	}, [candidateQuery, staffCandidates]);

	const loadStaff = async () => {
		setIsLoading(true);
		setError("");

		const result = await fetchApi(api.staff);

		if (result.success && result.data?.staff) {
			setStaffList(result.data.staff);
		} else {
			setError(result.error || "Failed to load team members.");
		}

		setIsLoading(false);
	};

	useEffect(() => {
		loadStaff();
	}, []);

	useEffect(() => {
		if (!showAddModal || !canManageRoles) {
			return;
		}

		setCandidateQuery("");

		const loadCandidates = async () => {
			setIsLoadingCandidates(true);

			const result = await fetchApi(api.staffCandidates);

			if (result.success && Array.isArray(result.data?.users)) {
				setStaffCandidates(result.data.users);
			} else {
				setError(result.error || "Failed to load users.");
			}

			setIsLoadingCandidates(false);
		};

		loadCandidates();
	}, [showAddModal, canManageRoles]);

	const closeAddModal = () => {
		if (isUpdatingRole) {
			return;
		}

		setShowAddModal(false);
		setCandidateQuery("");
	};

	const handleRoleChange = async (staffId, role, successMessage = "") => {
		setIsUpdatingRole(staffId);
		setError("");
		setMessage("");

		const result = await fetchApi(api.staffRole(staffId), {
			method: "PUT",
			body: JSON.stringify({ role })
		});

		if (result.success && result.data?.user) {
			const updatedUser = result.data.user;

			setStaffList((prev) => upsertStaffMember(prev, updatedUser));
			setStaffCandidates((prev) => upsertCandidate(prev, updatedUser));
			setMessage(successMessage || result.data.message || "Role updated successfully.");
		} else {
			setError(result.error || "Failed to update role.");
		}

		setIsUpdatingRole("");
	};

	if (isLoading) {
		return <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="size-8 text-lime-400 animate-spin" />
          <p className="text-zinc-400">Loading team...</p>
        </div>
      </div>;
	}

	return <div className="space-y-6">
      {error && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>}

      {message && <div className="p-4 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 text-sm">
          {message}
        </div>}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-white">Team Management</h3>
          <p className="text-sm text-zinc-400 mt-1">
            Promote existing users into staff and manage the current team roster from here.
          </p>
        </div>

        {canManageRoles && <Button onClick={() => setShowAddModal(true)} className={cn("h-12 px-5 rounded-xl font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400", "shadow-lg shadow-lime-500/25")}>
            <UserPlus className="size-5 mr-2" />
            Add Staff
          </Button>}
      </div>

      {!canManageRoles && <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 text-sm text-zinc-400">
          Admin accounts can view the team roster, but only authorized management accounts can add staff from existing users or change staff roles.
        </div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {staffList.map((member) => {
				const canEditThisMember =
					currentUser?.role === "superadmin"
						? member.role !== "superadmin"
						: currentUser?.role === "owner"
							? member.role === "admin"
							: false;

				return <div key={member.id} className="p-5 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all">
              <div className="flex items-start gap-4">
                <Avatar className="size-14 rounded-xl border border-lime-500/20 flex-shrink-0">
                <AvatarImage src={member.avatar} alt={member.name} className="rounded-xl" />
                <AvatarFallback className="rounded-xl bg-gradient-to-br from-lime-400/20 to-lime-500/10 border border-lime-500/20 font-heading text-xl font-bold text-lime-400">
                  {getUserInitials(member.name)}
                </AvatarFallback>
              </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-heading text-lg font-semibold text-white">
                        {member.name}
                      </h4>
                      <p className="text-sm text-zinc-400 truncate">{member.email}</p>
                    </div>
                    <span className={cn("px-2.5 py-1 rounded-lg text-xs font-semibold uppercase border", roleStyles[member.role] || roleStyles.user)}>
                      {member.role}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <p className="text-xs text-zinc-500">Phone</p>
                      <p className="text-sm text-white">{member.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-zinc-500">Joined</p>
                      <p className="text-sm text-white">{formatDate(member.joinDate)}</p>
                    </div>
                  </div>

                  {canEditThisMember && <div className="mt-4 pt-4 border-t border-zinc-800">
                      <label className="block text-xs text-zinc-500 mb-2">
                        Update role
                      </label>
                      <div className="flex gap-2">
                        {roleOptions.map((role) => <Button key={role} type="button" disabled={isUpdatingRole === member.id || member.role === role} onClick={() => handleRoleChange(member.id, role)} className={cn("h-10 px-4 rounded-xl text-sm font-semibold", member.role === role ? "bg-zinc-800 text-zinc-500" : "bg-zinc-800 hover:bg-zinc-700 text-white")}>
                            {isUpdatingRole === member.id ? "Saving..." : role}
                          </Button>)}
                      </div>
                    </div>}
                </div>
              </div>
            </div>;
			})}
      </div>

      {staffList.length === 0 && <div className="text-center py-12">
          <Users className="size-12 text-zinc-600 mx-auto mb-4" />
          <p className="text-zinc-400">No staff accounts found</p>
        </div>}

      {showAddModal && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={closeAddModal} />

          <div className="relative w-full max-w-3xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-400" />

            <div className="p-6">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-white">Add Staff From Existing Users</h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    Select an existing user account and promote it to admin without creating a new login.
                  </p>
                </div>
                <button onClick={closeAddModal} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
                  <X className="size-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Search Users</label>
                  <input type="text" value={candidateQuery} onChange={(event) => setCandidateQuery(event.target.value)} placeholder="Search by name, email, or phone" className={cn("w-full h-12 px-4 rounded-xl bg-zinc-800 border border-zinc-700", "text-white placeholder:text-zinc-500", "focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20")} />
                </div>

                <div className="p-3 rounded-xl bg-zinc-800/80 border border-zinc-700 text-sm text-zinc-400">
                  This list only shows existing users with the normal <span className="font-semibold text-zinc-200">user</span> role. Promoting someone here keeps the same account and upgrades access to <span className="font-semibold text-lime-400">admin</span>.
                </div>

                <div className="max-h-[28rem] overflow-y-auto pr-1">
                  {isLoadingCandidates ? <div className="flex flex-col items-center justify-center py-12">
                      <Loader2 className="size-8 text-lime-400 animate-spin" />
                      <p className="mt-4 text-sm text-zinc-400">Loading existing users...</p>
                    </div> : filteredCandidates.length > 0 ? <div className="space-y-3">
                      {filteredCandidates.map((candidate) => <div key={candidate.id} className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-start gap-4 min-w-0">
                            <Avatar className="size-12 rounded-xl border border-lime-500/20 flex-shrink-0">
                              <AvatarImage src={candidate.avatar} alt={candidate.name} className="rounded-xl" />
                              <AvatarFallback className="rounded-xl bg-gradient-to-br from-lime-400/20 to-lime-500/10 border border-lime-500/20 font-heading text-base font-bold text-lime-400">
                                {getUserInitials(candidate.name)}
                              </AvatarFallback>
                            </Avatar>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-heading text-base font-semibold text-white">
                                  {candidate.name}
                                </h4>
                                <span className={cn("px-2.5 py-1 rounded-lg text-xs font-semibold uppercase border", roleStyles[candidate.role] || roleStyles.user)}>
                                  {candidate.role}
                                </span>
                              </div>
                              <p className="text-sm text-zinc-400 truncate">{candidate.email}</p>
                              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                                <span>Phone: {candidate.phone}</span>
                                <span>Joined: {formatDate(candidate.joinDate)}</span>
                              </div>
                            </div>
                          </div>

                          <Button type="button" disabled={isUpdatingRole === candidate.id} onClick={() => handleRoleChange(candidate.id, "admin", `${candidate.name} is now an admin.`)} className={cn("h-11 rounded-xl px-4 font-semibold", "bg-gradient-to-r from-lime-400 to-lime-500 text-black", "hover:from-lime-300 hover:to-lime-400", "sm:min-w-[148px]")}>
                            {isUpdatingRole === candidate.id ? <>
                                <Loader2 className="size-4 mr-2 animate-spin" />
                                Adding...
                              </> : <>
                                <UserPlus className="size-4 mr-2" />
                                Make Admin
                              </>}
                          </Button>
                        </div>)}
                    </div> : <div className="text-center py-12">
                      <Users className="size-12 text-zinc-600 mx-auto mb-4" />
                      <p className="text-white font-medium">
                        {staffCandidates.length === 0 ? "No users are available to promote right now." : "No users match your search."}
                      </p>
                      <p className="text-sm text-zinc-400 mt-2">
                        {staffCandidates.length === 0 ? "Create regular user accounts from the members area first, then promote them here." : "Try a different name, email, or phone number."}
                      </p>
                    </div>}
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="button" onClick={closeAddModal} disabled={Boolean(isUpdatingRole)} variant="outline" className="h-12 rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700">
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>}
    </div>;
}
