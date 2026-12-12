import { RefreshCw } from "lucide-react";
import ChatList from "../discussions/components/ChatList";
import { useDiscussions } from "../discussions/hooks/discussions.hooks";
import Profile from "../user/components/Profile";
import { useUser } from "../user/hooks/user.hooks";

function Sidebar() {
  const { logout } = useUser();
  const { refresh } = useDiscussions();

  return (
    <div className="px-2 flex flex-col h-full w-full">
      <Profile />
      <div className="flex-1 min-h-0 overflow-y-scroll">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-medium text-lg">Discussions</h3>
          <button
            onClick={refresh}
            title="Rafraîchir"
            className="p-2 rounded-full cursor-pointer hover:bg-blue-500/20"
          >
            <RefreshCw className="size-4" />
          </button>
        </div>
        <ChatList />
      </div>
      <button
        onClick={logout}
        className="py-4 text-red-400 hover:bg-red-500/20 cursor-pointer"
      >
        Déconnecter
      </button>
    </div>
  );
}

export default Sidebar;
