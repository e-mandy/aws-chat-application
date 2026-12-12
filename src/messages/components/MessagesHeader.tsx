import { useConversationStore } from "../../discussions/store/conversation.store";

const MessagesHeader = () => {
  const selected = useConversationStore((s) => s.selected);
  const online = useConversationStore(
    (s) => s.conversations.find((c) => c.username === selected)?.online ?? false,
  );

  return (
    <div className="flex items-center gap-4 pl-4 py-4 bg-background-global/95">
      <div className={`avatar ${online ? "avatar-online" : "avatar-offline"}`}>
        <div className="rounded-full size-14 overflow-hidden">
          <img src="/avatar.png" alt={selected ?? ""} />
        </div>
      </div>
      <div>
        <p className="text-xl">{selected}</p>
        <span
          className={`text-xs ${online ? "text-green-400" : "text-slate-400"}`}
        >
          {online ? "Connecté" : "Hors ligne"}
        </span>
      </div>
    </div>
  );
};

export default MessagesHeader;
