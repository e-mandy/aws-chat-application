import { useUserStore } from "../store/user.store";

function Profile() {
  const user = useUserStore((s) => s.user);
  const socketState = useUserStore((s) => s.socketState);

  return (
    <div className="flex items-center gap-4 pl-2 py-4">
      <div
        className={`avatar ${socketState === "opened" ? "avatar-online" : "avatar-offline"}`}
      >
        <div className="rounded-full size-14 overflow-hidden">
          <img src="/avatar.png" alt={user?.username} />
        </div>
      </div>
      <div>
        <p className="text-lg">{user?.username}</p>
      </div>
    </div>
  );
}

export default Profile;
