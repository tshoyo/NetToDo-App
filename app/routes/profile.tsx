import { useState } from "react";
import { useAuthStore } from "../stores/authStore";
import api from "../lib/api";
import { User, Mail, Lock, Trash2, Save, Loader2, Camera } from "lucide-react";
import { useNavigate } from "react-router";

export function meta() {
  return [{ title: "NetToDo | Profile" }];
}

export default function Profile() {
  const { user, setAuth, logout } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await api.put("/profile", { name, email, password });
      setAuth(response.data, useAuthStore.getState().token!);
      setSuccess(true);
      setPassword("");
    } catch (err: any) {
      setError(err.response?.data || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !confirm(
        "Are you absolutely sure? This will delete all your tasks and lists forever.",
      )
    )
      return;

    try {
      await api.delete("/profile");
      logout();
      navigate("/login");
    } catch (err) {
      alert("Failed to delete account");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12">
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">
          Profile Settings
        </h1>
        <p className="mt-2 text-muted-foreground">
          Manage your account information and preferences
        </p>
      </header>

      <div className="flex items-center space-x-8 p-10 bg-card rounded-3xl border border-border">
        <div className="relative group">
          <div className="h-32 w-32 rounded-3xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-white text-5xl font-black shadow-2xl overflow-hidden ring-4 ring-background">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-full w-full object-cover"
              />
            ) : (
              user?.name.charAt(0).toUpperCase()
            )}
          </div>
          {/* <button className="absolute -bottom-2 -right-2 p-2.5 bg-card rounded-xl border border-border shadow-lg hover:text-primary transition-all">
            <Camera size={18} />
          </button> */}
        </div>
        <div>
          <h2 className="text-2xl font-bold">{user?.name}</h2>
          <p className="text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      <form
        onSubmit={handleUpdate}
        className="grid grid-cols-1 md:grid-cols-2 gap-8"
      >
        <div className="space-y-6 md:col-span-2">
          {error && (
            <div className="p-4 bg-destructive/10 text-destructive rounded-2xl border border-destructive/20 font-medium">
              {error}
            </div>
          )}
          {success && (
            <div className="p-4 bg-green-500/10 text-green-600 rounded-2xl border border-green-500/20 font-medium">
              Profile updated successfully!
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground ml-1">
            Full Name
          </label>
          <div className="relative">
            <User
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={20}
            />
            <input
              type="text"
              className="w-full pl-12 pr-4 py-3 bg-card border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground ml-1">
            Email Address
          </label>
          <div className="relative">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={20}
            />
            <input
              type="email"
              className="w-full pl-12 pr-4 py-3 bg-card border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-bold text-muted-foreground ml-1">
            New Password (leave blank to keep current)
          </label>
          <div className="relative">
            <Lock
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={20}
            />
            <input
              type="password"
              className="w-full pl-12 pr-4 py-3 bg-card border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="md:col-span-2 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto px-8 py-3 bg-primary text-primary-foreground font-bold rounded-2xl hover:shadow-xl hover:shadow-primary/30 transition-all flex items-center justify-center"
          >
            {loading ? (
              <Loader2 className="animate-spin mr-2" size={20} />
            ) : (
              <Save className="mr-2" size={20} />
            )}
            Save Changes
          </button>
        </div>
      </form>

      <div className="pt-12 mt-12 border-t border-border">
        <h3 className="text-xl font-bold text-destructive mb-4">Danger Zone</h3>
        <p className="text-muted-foreground mb-6 font-medium">
          Once you delete your account, there is no going back. Please be
          certain.
        </p>
        <button
          onClick={handleDeleteAccount}
          className="px-8 py-3 bg-destructive/10 text-destructive border border-destructive/20 font-bold rounded-2xl hover:bg-destructive hover:text-white transition-all flex items-center"
        >
          <Trash2 className="mr-2" size={20} />
          Delete Account
        </button>
      </div>
    </div>
  );
}
