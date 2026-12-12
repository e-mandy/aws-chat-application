import Sidebar from "../../components/Sidebar";
import MessagesContainer from "../../messages/components/MessagesContainer";
import { useDiscussionsSocket } from "../hooks/discussions.hooks";
import { useConversationStore } from "../store/conversation.store";

const DiscussionsPage = () => {
  useDiscussionsSocket();
  const selected = useConversationStore((s) => s.selected);

  return (
    <div className="w-full flex h-full">
      <div className="w-85 flex h-full">
        <Sidebar />
      </div>
      <div className="flex-1 bg-black">
        {selected ? (
          <MessagesContainer />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400">
            Choisis quelqu'un dans la liste pour discuter.
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscussionsPage;
