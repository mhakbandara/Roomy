import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import ColorSwatchPicker from "../components/room/ColorSwatchPicker";
import ProgressSteps from "../components/room/ProgressSteps";
import { useRoomStore } from "../store/roomStore";

const wallSwatches = [
  "#FFFFFF",
  "#E5E7EB",
  "#FEF3C7",
  "#DBEAFE",
  "#D1FAE5",
  "#FCE7F3",
];

const floorSwatches = [
  "#E5E7EB",
  "#7C2D12",
  "#3F1D0B",
  "#FFFFFF",
  "#1E293B",
  "#D97706",
];

export default function GlobalStylesPage() {
  const navigate = useNavigate();
  const roomSetup = useRoomStore((s) => s.roomSetup);
  const setRoomSetup = useRoomStore((s) => s.setRoomSetup);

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
            currentKey="styles"
            steps={[
              { key: "dimensions", label: "Room Dimensions", completed: true },
              { key: "styles", label: "Global Styles" },
              { key: "review", label: "Final Review" },
            ]}
          />
        </div>

        <div className="lg:flex lg:justify-end">
          <Card className="w-full max-w-xl p-8 shadow-[0_14px_40px_rgba(15,23,42,0.10)]">
            <ColorSwatchPicker
              label="Wall Color (Base)"
              options={wallSwatches}
              value={roomSetup.wallColor}
              onChange={(v) => setRoomSetup({ wallColor: v })}
              columns={6}
            />

            <ColorSwatchPicker
              className="mt-7"
              label="Floor texture / Color"
              options={floorSwatches}
              value={roomSetup.floorColor}
              onChange={(v) => setRoomSetup({ floorColor: v })}
              columns={3}
              swatchClassName="h-12"
            />

            <div className="mt-8 flex items-center justify-between">
              <Link to="/room/dimensions">
                <Button variant="secondary">Back</Button>
              </Link>
              <Button
                type="button"
                onClick={() => navigate("/room/review")}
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
