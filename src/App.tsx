import { Route, Routes } from "react-router";
import ProfileInformation from "./user/pages/ProfileInformation";
import { Toaster } from "react-hot-toast";
import DiscussionsPage from "./discussions/pages/DiscussionsPage";

function App() {
  return (
    <div className="min-h-screen flex items-center justify-center text-white bg-background-global">
      <Routes>
        <Route path="/accueil" element={<ProfileInformation />} />
        <Route path="/" element={<DiscussionsPage />} />
      </Routes>
      <Toaster />
    </div>
  );
}

export default App;
