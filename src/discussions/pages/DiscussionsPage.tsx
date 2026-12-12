import Sidebar from "../../components/Sidebar";
import MessagesContainer from "../../messages/components/MessagesContainer";
import { useUserStore } from "../../user/store/user.store";

const DiscussionsPage = () => {
  const { socket } = useUserStore();
  console.log(socket);
  return (
    <div className="w-full flex h-full">
      <div className="w-85 flex h-full">
        <Sidebar />
      </div>
      <div className="flex-1 bg-black">
        <MessagesContainer />
      </div>
    </div>
  );
};

export default DiscussionsPage;
