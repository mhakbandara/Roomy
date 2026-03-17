import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Input from "../components/common/Input";
import ProgressSteps from "../components/room/ProgressSteps";
import { useRoomStore } from "../store/roomStore";

function ColorDot({ value }) {
  return (
    <div
      className="h-10 w-10 rounded-2xl border border-slate-200"
      style={{ backgroundColor: value }}
    />
  );
}

export default function RoomReviewPage() {
  const navigate = useNavigate();
  const roomSetup = useRoomStore((s) => s.roomSetup);
  const setRoomSetup = useRoomStore((s) => s.setRoomSetup);
  const setItems = useRoomStore((s) => s.setItems);
  const setDesignId = useRoomStore((s) => s.setDesignId);
  const setSelectedItemId = useRoomStore((s) => s.setSelectedItemId);

  function onStart() {
    setDesignId(null);
    setItems([]);
    setSelectedItemId(null);
    navigate("/editor");
  }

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
            Review your room setup before launching the design editor.
          </div>

          <ProgressSteps
            className="mt-8"
            currentKey="review"
            steps={[
              { key: "dimensions", label: "Room Dimensions", completed: true },
              { key: "styles", label: "Global Styles", completed: true },
              { key: "review", label: "Final Review" },
            ]}
          />
        </div>

        <div className="lg:flex lg:justify-end">
          <Card className="w-full max-w-xl p-8 shadow-[0_14px_40px_rgba(15,23,42,0.10)]">
            <div className="text-sm font-semibold text-slate-900">Room Summary</div>
            <div className="mt-5 space-y-6">
              <Input
                label="Room Name"
                value={roomSetup.roomName}
                placeholder="e.g. Living Room"
                onChange={(e) => setRoomSetup({ roomName: e.target.value })}
              />

              <label className="block">
                <div className="text-sm font-medium text-slate-800">Room Type</div>
                <select
                  className="mt-2 w-full h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none focus:ring-4 focus:ring-slate-900/10"
                  value={roomSetup.roomType}
                  onChange={(e) => setRoomSetup({ roomType: e.target.value })}
                >
                  <option value="living_room">Living Room</option>
                  <option value="dining_room">Dining Room</option>
                  <option value="kitchen">Kitchen</option>
                  <option value="bedroom">Bedroom</option>
                  <option value="office">Office</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs text-slate-600">Dimensions</div>
                  <div className="mt-1 text-sm font-semibold text-slate-900">
                    {roomSetup.roomWidth}m × {roomSetup.roomLength}m
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs text-slate-600">Room Shape</div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 capitalize">
                    {String(roomSetup.roomShape).replaceAll("_", " ")}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-900">Base Colors</div>
                <div className="mt-3 flex items-center gap-3">
                  <div>
                    <div className="text-xs text-slate-600">Wall</div>
                    <div className="mt-2">
                      <ColorDot value={roomSetup.wallColor} />
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-600">Floor</div>
                    <div className="mt-2">
                      <ColorDot value={roomSetup.floorColor} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between">
              <Link to="/room/styles">
                <Button variant="secondary">Back</Button>
              </Link>
              <Button
                type="button"
                onClick={onStart}
                rightIcon={<span>→</span>}
                variant="brand"
              >
                Open Editor
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

