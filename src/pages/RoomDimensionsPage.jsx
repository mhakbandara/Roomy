import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Input from "../components/common/Input";
import ProgressSteps from "../components/room/ProgressSteps";
import { useRoomStore } from "../store/roomStore";

export default function RoomDimensionsPage() {
  const navigate = useNavigate();
  const roomSetup = useRoomStore((s) => s.roomSetup);
  const setRoomSetup = useRoomStore((s) => s.setRoomSetup);

  useEffect(() => {
    if (roomSetup.roomShape !== "circular") return;
    if (roomSetup.roomLength === roomSetup.roomWidth) return;
    setRoomSetup({ roomLength: roomSetup.roomWidth });
  }, [
    roomSetup.roomShape,
    roomSetup.roomLength,
    roomSetup.roomWidth,
    setRoomSetup,
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-14 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <Link
            to="/dashboard"
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            ← Go back to Dashboard
          </Link>
          <div className="mt-7 text-[40px] leading-[1.05] font-semibold tracking-tight text-slate-900">
            Define your Room
          </div>
          <div className="mt-2 text-slate-600">
            Specify the dimensions and base styles to initialize your 3D design
            workspace.
          </div>

          <ProgressSteps
            className="mt-8"
            currentKey="dimensions"
            steps={[
              { key: "dimensions", label: "Room Dimensions" },
              { key: "styles", label: "Global Styles" },
              { key: "review", label: "Final Review" },
            ]}
          />
        </div>

        <div className="lg:flex lg:justify-end">
          <Card className="w-full max-w-xl p-8 shadow-[0_14px_40px_rgba(15,23,42,0.10)]">
            {roomSetup.roomShape === "circular" ? (
              <div>
                <Input
                  label="Room Diameter (m)"
                  type="number"
                  value={roomSetup.roomWidth}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setRoomSetup({ roomWidth: v, roomLength: v });
                  }}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Room Width (m)"
                  type="number"
                  value={roomSetup.roomWidth}
                  onChange={(e) =>
                    setRoomSetup({ roomWidth: Number(e.target.value) })
                  }
                />
                <Input
                  label="Room Length (m)"
                  type="number"
                  value={roomSetup.roomLength}
                  onChange={(e) =>
                    setRoomSetup({ roomLength: Number(e.target.value) })
                  }
                />
              </div>
            )}

            <div className="mt-6">
              <div className="text-sm font-medium text-slate-900">
                Room Shape Configuration
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {[
                  { key: "rectangular", label: "Rectangular" },
                  { key: "l_shaped", label: "L - Shaped" },
                  { key: "t_shaped", label: "T - Shaped" },
                  { key: "circular", label: "Circular" },
                  { key: "open_plan", label: "Open Plan" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setRoomSetup({ roomShape: opt.key })}
                    className={[
                      "h-10 rounded-2xl border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-4",
                      roomSetup.roomShape === opt.key
                        ? "border-blue-600 bg-blue-50 text-blue-800 focus-visible:ring-blue-500/15"
                        : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50 focus-visible:ring-slate-900/10",
                    ].join(" ")}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between">
              <Link to="/dashboard">
                <Button variant="secondary">Cancel</Button>
              </Link>
              <Button
                type="button"
                onClick={() => navigate("/room/styles")}
                rightIcon={<span>→</span>}
                variant="brand"
              >
                Next Step
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
