import { useEffect } from "react";
import { useNavigate, NavLink } from "react-router";
import { useAuthStore } from "../stores/authStore";
import { ArrowRight, Layout, Zap, Shield, Sparkles } from "lucide-react";

export function meta() {
  return [{ title: "NetToDo | Home" }];
}

export default function Home() {
  const { token, _hasHydrated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (_hasHydrated && token) {
      navigate("/app");
    }
  }, [_hasHydrated, token, navigate]);

  if (_hasHydrated && token) return null;

  return (
    <div className="min-h-screen bg-background overflow-hidden relative">
      {/* Decorative elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[150px] animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-500/10 rounded-full blur-[150px] animate-pulse" />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold tracking-wide animate-bounce">
            <Sparkles size={16} className="mr-2" />
            NetToDo
          </div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tighter">
            Organize your life with{" "}
            <span className="bg-gradient-to-br from-primary via-indigo-500 to-purple-600 bg-clip-text text-transparent">
              Precision.
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground font-medium leading-relaxed max-w-3xl mx-auto">
            Todo application built for speed, security, and beauty.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <NavLink
              to="/register"
              className="w-full sm:w-auto px-10 py-5 bg-primary text-primary-foreground text-lg font-black rounded-2xl hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 transition-all flex items-center justify-center"
            >
              Get Started for Free
              <ArrowRight className="ml-2" size={20} />
            </NavLink>
            <NavLink
              to="/login"
              className="w-full sm:w-auto px-10 py-5 bg-card text-foreground border border-border text-lg font-bold rounded-2xl hover:bg-secondary transition-all"
            >
              Sign In
            </NavLink>
          </div>
        </div>

        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Zap,
              title: "Fast and Interactive",
              desc: "Built with React Router 7 and Zustand",
            },
            {
              icon: Layout,
              title: "Modern UI",
              desc: "Modern glassmorphism design with full dark mode support.",
            },
            {
              icon: Shield,
              title: "Secure",
              desc: "JWT-based authentication and secure data processing.",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="p-10 bg-card rounded-3xl border border-border hover:border-primary/50 transition-all hover:shadow-xl group"
            >
              <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <feature.icon size={28} />
              </div>
              <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed font-medium">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
