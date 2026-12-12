import Conversation from "./Conversation";
import { useDiscussions } from "../hooks/discussions.hooks";

function ChatList() {
  const { conversations, selected, openConversation } = useDiscussions();

  if (conversations.length === 0) {
    return (
      <p className="px-4 text-sm text-slate-400">Aucun autre utilisateur</p>
    );
  }

  return (
    <div className="flex flex-1 flex-col w-full">
      {conversations.map((conv) => (
        <Conversation
          key={conv.username}
          conversation={conv}
          isSelected={conv.username === selected}
          onClick={() => openConversation(conv.username)}
        />
      ))}
    </div>
  );
}

export default ChatList;
