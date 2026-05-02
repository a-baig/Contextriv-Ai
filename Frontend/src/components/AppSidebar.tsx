import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FaBars, FaTimes, FaHome, FaPlus } from "react-icons/fa";
import { BsThreeDots } from "react-icons/bs";
import { Link } from "react-router-dom";

import { ROUTES } from "@/utils/routes";
import { useSession } from "@/hooks/useSession";

export function AppSidebar() {
  const { open, toggleSidebar } = useSidebar();
  const { session, logout } = useSession();

  const user = session?.user;

  return (
    <Sidebar
      side="left"
      variant="sidebar"
      className="border-r border-black/80 bg-white"
    >
      <SidebarHeader className="bg-secondary p-4 text-white">
        <h1 className="text-xl font-bold">Contextriv AI</h1>
        <button
          onClick={toggleSidebar}
          className={`fixed z-99 top-5 ${open ? "left-53" : "-left-1"} rounded-none bg-white/20 p-2 transition-all hover:bg-white/30`}
          aria-label="Toggle sidebar"
        >
          {open ? (
            <FaTimes className="h-3 w-3 text-white" />
          ) : (
            <FaBars className="h-3 w-3 text-white" />
          )}
        </button>
      </SidebarHeader>

      <SidebarContent className="bg-secondary px-2 text-white">
        <SidebarGroup>
          <SidebarMenu className="space-y-2">
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                className="h-12 rounded-sm bg-white/5 px-3"
              >
                <Link
                  to={ROUTES.dashboard} // Updated route name
                  className="flex items-center gap-2 no-underline"
                >
                  <FaHome className="h-5 w-5" />
                  <span>Overview</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                className="h-12 rounded-sm bg-white/5 px-3"
              >
                <Link
                  to={ROUTES.createChatbot} // Updated route name
                  className="flex items-center gap-2 no-underline"
                >
                  <FaPlus className="h-5 w-5" />
                  <span>Create Chatbot</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="bg-secondary border-t border-white/20 py-4 text-white">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="w-full hover:bg-transparent hover:text-white"
            >
              <div className="flex w-full items-center gap-3">
                <Avatar className="h-8 w-8 border border-white/30 text-black">
                  <AvatarFallback className="bg-white text-black font-semibold">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>

                <div className="flex flex-col leading-tight">
                  <span className="text-sm font-medium">
                    {user?.name || "Loading..."}
                  </span>
                  <span className="text-xs text-white/70">
                    {user?.email || ""}
                  </span>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="ml-auto rounded-full p-1 hover:bg-white/10">
                      <BsThreeDots className="text-white" size={20} />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    sideOffset={20}
                    className="w-32 rounded-xs border-0 bg-white text-black"
                  >
                    <DropdownMenuItem>
                      <Link
                        className="font-normal no-underline w-full"
                        to={ROUTES.dashboard}
                      >
                        Settings
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={logout}
                      className="cursor-pointer text-red-600 focus:text-red-700"
                    >
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
