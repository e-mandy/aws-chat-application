import ChatList from "../discussions/components/ChatList";
import Profile from "../user/components/Profile";

function Sidebar() {
  return (
    <div className="px-2 flex flex-col h-full w-full">
      <Profile />
      <div className="flex-1 min-h-0 overflow-y-scroll">
        <h3 className="font-medium text-lg mb-6">Discussions</h3>
        <ChatList />
      </div>
      <button className="py-4 text-red-400 hover:bg-red-500/20">
        Déconnecter
      </button>
    </div>
  );
}

export default Sidebar;
