import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { ROUTES } from "./utils/routes";
import "./styles/index.css";
import AuthLayout from "./layouts/AuthLayout";
import ProtectedLayout from "./layouts/ProtectedLayout";
import LoginForm from "./components/forms/LoginForm";
import SignupForm from "./components/forms/SignupForm";
import Dashboard from "./pages/Dashboard";
import CreateChatbotPage from "./pages/CreateChatbot";
import SingleChatbot from "./pages/SingleChatbot";

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      {
        path: ROUTES.login,
        element: <LoginForm />,
      },

      {
        path: ROUTES.signup,
        element: <SignupForm />,
      },
    ],
  },
   {
    element: <ProtectedLayout />,
    children: [
      {
        path: ROUTES.dashboard,
        element: <Dashboard />,
      },
      {
        path: ROUTES.createChatbot,
        element: <CreateChatbotPage />,
      },
      {
        path: ROUTES.singleChatbot,
        element: <SingleChatbot />,
      },
    ],
  },
]);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;
