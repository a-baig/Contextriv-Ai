interface IRoutes {
  signup: string;
  login: string;
  dashboard: string;
  createChatbot: string;
  singleChatbot: string;
}

export const ROUTES: IRoutes = {
  signup: "/signup",
  login: "/login",
  dashboard: "/dashboard",
  createChatbot: "/chatbot/create",
  singleChatbot: "/chatbot/:chatbotId",
};
