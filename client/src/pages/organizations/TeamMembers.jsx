import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { MoreVertical, UserPlus, X } from "lucide-react";
import Card from "../../components/ui/Card.jsx";
import Button from "../../components/ui/Button.jsx";
import Badge from "../../components/ui/Badge.jsx";
import InviteMemberModal from "../../components/organizations/InviteMemberModal.jsx";
import {
  fetchMembers,
  fetchInvites,
  updateMemberRole,
  removeMember,
  cancelInvite,
  clearOrgError,
} from "../../features/organizations/organizationSlice.js";

export default function TeamMembers() {
  const dispatch = useDispatch();
  const { active, members, invites, membersStatus, error } = useSelector(
    (state) => state.organizations
  );
  const { user } = useSelector((state) => state.auth);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);

  const myRole = active?.role;
  const canManage = myRole === "owner" || myRole === "admin";

  useEffect(() => {
    if (active?._id) {
      dispatch(fetchMembers(active._id));
      if (canManage) dispatch(fetchInvites(active._id));
    }
  }, [active?._id, dispatch, canManage]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearOrgError());
    }
  }, [error, dispatch]);

  const handleRoleChange = (membershipId, role) => {
    dispatch(updateMemberRole({ orgId: active._id, memberId: membershipId, role }));
    setOpenMenuId(null);
  };

  const handleRemove = (membershipId) => {
    dispatch(removeMember({ orgId: active._id, memberId: membershipId }));
    setOpenMenuId(null);
  };

  const handleCancelInvite = (inviteId) => {
    dispatch(cancelInvite({ orgId: active._id, inviteId }));
  };

  if (!active) return null;

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Team members</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage who has access to {active.name}
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Invite member
          </Button>
        )}
      </div>

      <Card className="mb-6 !p-0">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {membersStatus === "loading" && (
            <p className="p-4 text-sm text-slate-400">Loading members…</p>
          )}
          {members.map((m) => (
            <div key={m.membershipId} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                  {m.user?.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {m.user?.name}
                    {m.user?.email === user?.email && (
                      <span className="ml-1.5 text-xs text-slate-400">(you)</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{m.user?.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant={m.role}>{m.role}</Badge>
                {canManage && m.role !== "owner" && (
                  <div className="relative">
                    <button
                      onClick={() => setOpenMenuId(openMenuId === m.membershipId ? null : m.membershipId)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    {openMenuId === m.membershipId && (
                      <div className="absolute right-0 z-30 mt-1 w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                        {myRole === "owner" && (
                          <button
                            onClick={() =>
                              handleRoleChange(m.membershipId, m.role === "admin" ? "member" : "admin")
                            }
                            className="w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            {m.role === "admin" ? "Demote to member" : "Promote to admin"}
                          </button>
                        )}
                        <button
                          onClick={() => handleRemove(m.membershipId)}
                          className="w-full rounded-md px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          Remove from org
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {canManage && invites.length > 0 && (
        <Card className="!p-0">
          <p className="border-b border-slate-100 px-4 py-3 text-sm font-medium text-slate-600 dark:border-slate-800 dark:text-slate-300">
            Pending invites
          </p>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {invites.map((invite) => (
              <div key={invite._id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{invite.email}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Invited as {invite.role}</p>
                </div>
                <button
                  onClick={() => handleCancelInvite(invite._id)}
                  className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <InviteMemberModal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        orgId={active._id}
        canInviteAdmin={myRole === "owner"}
      />
    </div>
  );
}
