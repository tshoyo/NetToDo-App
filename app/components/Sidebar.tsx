import { NavLink, useNavigate } from "react-router";
import { useAuthStore } from "../stores/authStore";
import { useThemeStore } from "../stores/themeStore";
import { useLists } from "../hooks/useLists";
import {
  LayoutDashboard,
  Calendar,
  Trash2,
  User,
  LogOut,
  Plus,
  Moon,
  Sun,
  ChevronLeft,
  ChevronRight,
  Hash,
  Loader2,
  Edit2,
  Check,
  X as CloseIcon,
} from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const {
    lists,
    createList,
    deleteList,
    renameList,
    isLoading: listsLoading,
  } = useLists();
  const [collapsed, setCollapsed] = useState(false);
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [editingListId, setEditingListId] = useState<number | null>(null);
  const [editListName, setEditListName] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    try {
      const newList = await createList(newListName);
      setNewListName("");
      setIsCreatingList(false);
      navigate(`/app/list/${newList.id}`);
    } catch (err) {
      console.error("Failed to create list", err);
    }
  };

  const handleRenameList = async (id: number, e: React.FormEvent) => {
    e.preventDefault();
    if (!editListName.trim()) return;
    try {
      await renameList({ id, name: editListName });
      setEditingListId(null);
    } catch (err) {
      console.error("Failed to rename list", err);
    }
  };

  const handleDeleteList = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (
      confirm(
        "Are you sure you want to delete this list? This will remove all tasks as well.",
      )
    ) {
      try {
        await deleteList(id);
        navigate("/app");
      } catch (err) {
        console.error("Failed to delete list", err);
      }
    }
  };

  const navItems = [
    { icon: LayoutDashboard, label: "Overview", to: "/app" },
    { icon: Calendar, label: "Calendar", to: "/app/calendar" },
    { icon: Trash2, label: "Trash", to: "/app/trash" },
    { icon: User, label: "Profile", to: "/app/profile" },
  ];

  return (
    <aside
      className={cn(
        "h-screen flex flex-col bg-card border-r border-border transition-all duration-300 relative z-20 shadow-xl",
        collapsed ? "w-20" : "w-64",
      )}
    >
      <div className="p-6 flex items-center justify-between">
        {!collapsed && (
          <h1 className="text-2xl font-black bg-gradient-to-br from-primary via-indigo-500 to-purple-600 bg-clip-text text-transparent">
            NetToDo
          </h1>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-xl bg-secondary text-secondary-foreground hover:bg-indigo-500 hover:text-white transition-all shadow-sm"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/app"}
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-2xl transition-all group relative",
                isActive
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )
            }
          >
            <item.icon
              size={22}
              className={cn("min-w-[22px]", !collapsed && "mr-3")}
            />
            {!collapsed && <span className="font-semibold">{item.label}</span>}
          </NavLink>
        ))}

        <div className="pt-6 mt-6 border-t border-border">
          {!collapsed && (
            <div className="flex items-center justify-between px-2 mb-4">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                My Lists
              </p>
              <button
                onClick={() => setIsCreatingList(!isCreatingList)}
                className="p-1 rounded-md hover:bg-secondary text-muted-foreground transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          )}

          <div className="space-y-1">
            {listsLoading ? (
              <div className="flex justify-center py-4">
                <Loader2
                  className="animate-spin text-muted-foreground"
                  size={20}
                />
              </div>
            ) : (
              lists.map((list) => (
                <div key={list.id} className="group relative">
                  {editingListId === list.id ? (
                    <form
                      onSubmit={(e) => handleRenameList(list.id, e)}
                      className="px-2 py-1"
                    >
                      <div className="flex items-center bg-secondary rounded-xl px-2">
                        <input
                          autoFocus
                          type="text"
                          className="w-full py-1 text-sm bg-transparent outline-none"
                          value={editListName}
                          onChange={(e) => setEditListName(e.target.value)}
                        />
                        <button type="submit" className="p-1 text-green-500">
                          <Check size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingListId(null)}
                          className="p-1 text-muted-foreground"
                        >
                          <CloseIcon size={14} />
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center">
                      <NavLink
                        to={`/app/list/${list.id}`}
                        className={({ isActive }) =>
                          cn(
                            "flex-1 flex items-center px-4 py-2.5 rounded-2xl transition-all group",
                            isActive
                              ? "bg-indigo-500/10 text-indigo-500 font-bold"
                              : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                          )
                        }
                      >
                        <Hash
                          size={18}
                          className={cn("min-w-[18px]", !collapsed && "mr-3")}
                        />
                        {!collapsed && (
                          <span className="truncate">{list.name}</span>
                        )}
                      </NavLink>

                      {!collapsed && (
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              setEditingListId(list.id);
                              setEditListName(list.name);
                            }}
                            className="p-1 hover:text-primary transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={(e) => handleDeleteList(list.id, e)}
                            className="p-1 hover:text-destructive transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {!collapsed && isCreatingList && (
            <form onSubmit={handleCreateList} className="mt-2 px-2">
              <input
                autoFocus
                type="text"
                placeholder="List name..."
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-xl outline-none focus:ring-2 focus:ring-primary transition-all"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onBlur={() => !newListName && setIsCreatingList(false)}
              />
            </form>
          )}

          {collapsed && (
            <button
              onClick={() => setIsCreatingList(true)}
              className="flex items-center justify-center w-full py-3 text-muted-foreground hover:bg-secondary rounded-2xl transition-all"
            >
              <Plus size={22} />
            </button>
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-border space-y-2">
        <button
          onClick={toggleTheme}
          className={cn(
            "flex items-center w-full px-4 py-3 rounded-2xl text-muted-foreground hover:bg-secondary hover:text-foreground transition-all",
            collapsed && "justify-center",
          )}
        >
          {theme === "light" ? (
            <Moon size={22} className={collapsed ? "" : "mr-3"} />
          ) : (
            <Sun size={22} className={collapsed ? "" : "mr-3"} />
          )}
          {!collapsed && (
            <span className="font-semibold">
              {theme === "light" ? "Dark Mode" : "Light Mode"}
            </span>
          )}
        </button>

        <button
          onClick={handleLogout}
          className={cn(
            "flex items-center w-full px-4 py-3 rounded-2xl text-destructive hover:bg-destructive/10 transition-all font-semibold",
            collapsed && "justify-center",
          )}
        >
          <LogOut size={22} className={collapsed ? "" : "mr-3"} />
          {!collapsed && <span>Logout</span>}
        </button>

        {!collapsed && user && (
          <div className="pt-4 flex items-center px-2">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black shadow-lg overflow-hidden shrink-0">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-bold truncate">{user.name}</p>
              <p className="text-[10px] text-muted-foreground truncate uppercase tracking-tighter">
                {user.email}
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
