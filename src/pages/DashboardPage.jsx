import { Link } from "react-router-dom";
import {
  ArrowRight,
  FolderOpen,
  Grid3X3,
  Mail,
  MapPin,
  Phone,
  Settings,
  Sofa,
} from "lucide-react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Navbar from "../components/layout/Navbar";
import { useAuthStore } from "../store/authStore";
import heroImg from "../assets/hero.png";

export default function DashboardPage() {
  const signOut = useAuthStore((s) => s.signOut);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        links={[
          { to: "/dashboard", label: "Home" },
          { href: "#about", label: "About" },
          { href: "#contact", label: "Contact Us" },
        ]}
        rightSlot={
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm">
              R
            </div>
            <Button variant="secondary" size="sm" onClick={() => signOut()}>
              Log out
            </Button>
          </div>
        }
      />

      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="absolute inset-0">
            <img
              src={heroImg}
              alt=""
              className="h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-white/20" />
          </div>
          <div className="relative px-8 py-12 lg:px-12 lg:py-16">
            <div className="text-center">
              <div className="text-slate-900 font-semibold tracking-tight">
                Roomify
              </div>
              <div className="mt-4 text-4xl lg:text-5xl font-semibold tracking-tight text-slate-900">
                Visualize Your Home in 3D
              </div>
              <div className="mt-3 text-sm lg:text-base text-slate-600 max-w-2xl mx-auto">
                Plan, design and decorate your home in 3D{" "}
                <br className="hidden sm:block" />
                without any special skills
              </div>
              <div className="mt-8 flex items-center justify-center gap-3">
                <Link to="/room/dimensions">
                  <Button>Start</Button>
                </Link>
                <Link to="/saved">
                  <Button variant="secondary">Saved Design</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <div className="text-slate-900 font-semibold">
            Workspace is ready. What would you like to design today?
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Create New Room",
                description: "Start a new floor plan with 2D modeling tool.",
                icon: <Grid3X3 className="h-5 w-5" />,
                accent: "border-blue-200 ring-blue-100",
                to: "/room/dimensions",
              },
              {
                title: "Saved Design",
                description:
                  "Continue working on your active project and drafts.",
                icon: <FolderOpen className="h-5 w-5" />,
                accent: "border-emerald-200 ring-emerald-100",
                to: "/saved",
              },
              {
                title: "Furniture Library",
                description: "Browse furniture items and materials.",
                icon: <Sofa className="h-5 w-5" />,
                accent: "border-amber-200 ring-amber-100",
                to: "/editor",
              },
              {
                title: "Settings",
                description: "Manage your account and system preferences.",
                icon: <Settings className="h-5 w-5" />,
                accent: "border-slate-200 ring-slate-100",
                to: "/settings",
              },
            ].map((c) => (
              <Card
                key={c.title}
                className={`p-5 rounded-2xl border ${c.accent} shadow-sm`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="h-10 w-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-900">
                      {c.icon}
                    </div>
                    <div className="mt-4 font-semibold text-slate-900">
                      {c.title}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      {c.description}
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    to={c.to}
                    className="inline-flex items-center gap-1 text-sm font-medium text-slate-900 hover:underline underline-offset-4"
                  >
                    Explore <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div
          id="about"
          className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center"
        >
          <div>
            <div className="text-2xl font-semibold tracking-tight text-slate-900">
              What is Roomify?
            </div>
            <div className="mt-4 text-slate-600 leading-relaxed">
              Simple and intuitive interior design software. An online platform
              that helps you plan, design, and decorate any space with ease.
              Visualize your ideas in realistic 3D and achieve professional
              results without needing design experience.
            </div>
            <div className="mt-6 flex gap-3">
              <Link to="/room/dimensions">
                <Button>Start a design</Button>
              </Link>
              <Link to="/saved">
                <Button variant="secondary">View saved</Button>
              </Link>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <img src={heroImg} alt="" className="w-full h-72 object-cover" />
          </div>
        </div>

        <div className="mt-14 text-center">
          <div className="text-2xl font-semibold tracking-tight text-slate-900">
            Discover Smart Solutions Designed for You
          </div>
          <div className="mt-3 text-slate-600 max-w-2xl mx-auto">
            Build, iterate, and visualize faster with Roomify&apos;s guided room
            setup, furniture library, and 2D/3D switching workflow.
          </div>
        </div>

        <div id="contact" className="mt-10">
          <Card className="p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="text-slate-900 font-semibold">Contact Us</div>
                <div className="mt-1 text-slate-600 text-sm">
                  Questions, feedback, or issues saving designs? Reach us here.
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href="mailto:support@roomify.app">
                  <Button leftIcon={<Mail className="h-4 w-4" />}>
                    Email support
                  </Button>
                </a>
                <Link to="/settings">
                  <Button variant="secondary">Settings</Button>
                </Link>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-2 text-slate-900 font-medium">
                  <Mail className="h-4 w-4" />
                  Email
                </div>
                <div className="mt-2 text-sm text-slate-700">
                  support@roomify.app
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Typical response: 1–2 business days
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-2 text-slate-900 font-medium">
                  <Phone className="h-4 w-4" />
                  Phone
                </div>
                <div className="mt-2 text-sm text-slate-700">
                  +1 (555) 010-2048
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Mon–Fri, 9:00–17:00
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-2 text-slate-900 font-medium">
                  <MapPin className="h-4 w-4" />
                  Location
                </div>
                <div className="mt-2 text-sm text-slate-700">Remote-first</div>
                <div className="mt-1 text-xs text-slate-500">
                  Serving teams worldwide
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
