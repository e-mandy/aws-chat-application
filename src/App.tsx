import { Navigate, Route, Routes } from "react-router";
import ProfileInformation from "./user/pages/ProfileInformation";
import { Toaster } from "react-hot-toast";
import DiscussionsPage from "./discussions/pages/DiscussionsPage";
import { useUserStore } from "./user/store/user.store";

function App() {
  const { user } = useUserStore();
  return (
    <div className="h-screen max-h-screen overflow-hidden flex items-center justify-center text-white bg-background-global">
      <Routes>
        <Route
          path="/accueil"
          element={!user ? <ProfileInformation /> : <Navigate to="/" />}
        />
        <Route
          path="/"
          element={user ? <DiscussionsPage /> : <Navigate to="/accueil" />}
        />
      </Routes>
      <Toaster />
    </div>
  );
}

export default App;
