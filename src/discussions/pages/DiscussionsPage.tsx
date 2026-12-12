import Sidebar from "../../components/Sidebar";

const DiscussionsPage = () => {
  return (
    <div className="w-full h-screen flex">
      <div className="h-full w-85 ">
        <Sidebar />
      </div>
      <div className="flex-1 bg-blue-900"></div>
    </div>
  );
};

export default DiscussionsPage;
