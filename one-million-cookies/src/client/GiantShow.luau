--!strict
-- Makes the giant act: he sleeps with his chin on the table, then rises up over everything when he wakes.
-- Each player sees him rise to the right height for where they're standing, so his face is always in view.
local RunService = game:GetService("RunService")

local GiantShow = {}

local STILL = { Arm = true, Hand = true, Finger = true, Cuff = true } -- these stay on the table
local SLEEP_DROP = -465
local moving: { { part: any, home: CFrame, eye: boolean } } = {}
local head: any
local headHome: CFrame
local lift = SLEEP_DROP

local function wakingLift(): number
	local camera = workspace.CurrentCamera
	if not camera then
		return 0
	end
	local at = camera.CFrame.Position
	local gap = ((headHome.Position - at) * Vector3.new(1, 0, 1)).Magnitude
	-- far away he towers over the gates; up close he peeks over the edge of the table
	return math.clamp(at.Y - 100 + gap * 0.345, 40, 520) - headHome.Position.Y
end

local function update(seconds: number)
	local mood = workspace:GetAttribute("GiantMood")
	local now = os.clock()
	local goal, speed, tilt = SLEEP_DROP + math.sin(now * 1.6) * 7, 1.6, 0
	if mood == "Stirring" then
		goal, speed, tilt = wakingLift() * 0.8 + SLEEP_DROP * 0.2, 1.1, math.sin(now * 9) * 0.035
	elseif mood == "Awake" then
		goal, speed = wakingLift(), 7
	end
	lift += (goal - lift) * math.min(1, seconds * speed)

	local pivot = headHome.Position
	local shift = CFrame.new(pivot + Vector3.new(0, lift, 0)) * CFrame.Angles(0, 0, tilt) * CFrame.new(-pivot)
	-- his eyes follow you
	local look = Vector3.zero
	local camera = workspace.CurrentCamera
	if mood == "Awake" and camera then
		look = Vector3.new(math.clamp((camera.CFrame.Position.X - pivot.X) * 0.05, -9, 9), -8, 0)
	end
	for _, item in moving do
		local to = shift * item.home
		item.part.CFrame = if item.eye then to + look else to
	end
end

function GiantShow.start(giant: any)
	head = giant:WaitForChild("Head")
	headHome = head.CFrame
	for _, part in giant:GetChildren() do
		if part:IsA("BasePart") and not STILL[part.Name] then
			table.insert(moving, { part = part, home = part.CFrame, eye = part.Name == "Pupil" or part.Name == "Glint" })
		end
	end
	RunService.Heartbeat:Connect(update)
end

return GiantShow
