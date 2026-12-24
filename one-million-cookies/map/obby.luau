-- lune run map/obby
-- Builds the obby: 100 stages spiralling up a giant cake tower, into build/Obby.rbxm.
-- Every jump is checked against the player's real jump, so nothing impossible can be built.
local fs = require("@lune/fs")
local roblox = require("@lune/roblox")
local Config = require("../src/shared/Config")

local Instance, Vector3, CFrame, Color3, Enum = roblox.Instance, roblox.Vector3, roblox.CFrame, roblox.Color3, roblox.Enum
local UDim2 = roblox.UDim2
local rad, sin, cos = math.rad, math.sin, math.cos

local STAGE = 66 -- studs from one checkpoint to the next
local RISE = 8 -- height gained per stage
local PER = Config.Obby.StagesPerSection
local SIDE = STAGE * PER
local CENTRE = Vector3.new(640, 0, -120)
local PAD = 12 -- checkpoint size
local RUN = STAGE - PAD -- space between two checkpoints

local obby = Instance.new("Folder")
obby.Name = "Obby"
local function folder(name)
	local f = Instance.new("Folder")
	f.Name = name
	f.Parent = obby
	return f
end
local course, checkpoints, scenery = folder("Course"), folder("Checkpoints"), folder("Scenery")

local function part(parent, name, size, cf, color, opts)
	opts = opts or {}
	local p = Instance.new(opts.class or "Part")
	p.Name = name
	p.Anchored = true
	p.Size = size
	p.CFrame = cf
	p.Color = Color3.fromHex(color)
	p.Material = opts.material or Enum.Material.SmoothPlastic
	if not opts.class then
		p.Shape = opts.shape or Enum.PartType.Block
	end
	p.Transparency = opts.transparency or 0
	p.CanCollide = opts.collide ~= false
	p.CastShadow = opts.shadow ~= false
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	for key, value in opts.attributes or {} do
		p:SetAttribute(key, value)
	end
	return p
end
local UPRIGHT = CFrame.Angles(0, 0, rad(90))
local CYLINDER, BALL = Enum.PartType.Cylinder, Enum.PartType.Ball

local function sign(parent, text, height, width, color)
	local b = Instance.new("BillboardGui")
	b.Name = "Sign"
	b.Size = UDim2.fromScale(width, width * 0.28)
	b.StudsOffsetWorldSpace = Vector3.new(0, height, 0)
	b.MaxDistance = 220
	b.Parent = parent
	local t = Instance.new("TextLabel")
	t.Name = "Label"
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundTransparency = 1
	t.Text = text
	t.TextColor3 = Color3.fromHex(color or "FFFFFF")
	t.TextScaled = true
	t.FontFace = roblox.Font.fromEnum(Enum.Font.FredokaOne)
	t.Parent = b
	local s = Instance.new("UIStroke")
	s.Thickness = 4
	s.Color = Color3.fromHex("5A2E12")
	s.Parent = t
end

------------------------------------------------------------------ jump checker
local GRAVITY, SPEED, JUMP = Config.Gravity, Config.WalkSpeed, Config.JumpPower
local BOUNCE = 95
local last -- the platform we are jumping from
local jumps, hardest = 0, 0
local function step(u, v, h, length, width, opts)
	opts = opts or {}
	local now = { u = u, v = v, h = h, a = length / 2, b = width / 2, launch = opts.launch or JUMP, climb = opts.climb }
	if last and not now.climb then
		local up = h - last.h
		local room = last.launch ^ 2 - 2 * GRAVITY * up
		assert(room > 0 and up < 0.85 * last.launch ^ 2 / (2 * GRAVITY), string.format("jump too high at %d: %.1f", u, up))
		local air = (last.launch + math.sqrt(room)) / GRAVITY
		local du = math.max(0, math.abs(u - last.u) - now.a - last.a)
		local dv = math.max(0, math.abs(v - last.v) - now.b - last.b)
		local use = math.sqrt(du * du + dv * dv) / (air * SPEED)
		assert(use < 0.72, string.format("jump too far at %d: %.0f%%", u, use * 100))
		jumps += 1
		hardest = math.max(hardest, use)
	end
	last = now
end

------------------------------------------------------------------ the ten kinds of stage
-- at(u, v, h) gives a place along the stage: u forward, v sideways, h up. d is difficulty, 1 to 5.
local COOKIE, CHOC = "E0A458", "4A2512"

local function spread(n, length) -- centres for n platforms with equal gaps
	local gap = (RUN - n * length) / (n + 1)
	return function(i)
		return PAD / 2 + gap * i + length * (i - 0.5)
	end
end
local function side(i)
	return i % 2 == 0 and 1 or -1
end

local function cookie(at, u, v, h, size, attributes, color)
	part(course, "Cookie", Vector3.new(1.6, size, size), at(u, v, h - 0.8) * UPRIGHT, color or COOKIE, { shape = CYLINDER, attributes = attributes })
	if not attributes then
		for i = 1, 5 do
			local a, r = i * 2.4, size * 0.17 * math.sqrt(i)
			part(course, "Chip", Vector3.new(1, 1, 1), at(u + cos(a) * r, v + sin(a) * r, h - 0.1), CHOC, { shape = BALL, collide = false, shadow = false })
		end
	end
end

local kinds = {
	function(at, d) -- Cookie Steps
		local n = d < 4 and 4 or 3
		local size = d < 4 and 9 - d * 0.6 or 10 - d
		local place = spread(n, size)
		for i = 1, n do
			local v, h = side(i) * (1 + d), RISE * i / (n + 1)
			step(place(i), v, h, size * 0.8, size * 0.8)
			cookie(at, place(i), v, h, size)
		end
	end,
	function(at, d) -- Wafer Walk
		local length, width = 19, 3.6 - d * 0.4
		local place = spread(2, length)
		for i = 1, 2 do
			local v, h = side(i) * (1 + d * 0.7), RISE * i / 3
			step(place(i), v, h, length, width)
			part(course, "Wafer", Vector3.new(width, 1.2, length), at(place(i), v, h - 0.6), i == 1 and "FFB4CF" or "FFD98A")
			for s = -2, 2 do
				part(course, "WaferLine", Vector3.new(width + 0.1, 1.25, 0.5), at(place(i) + s * 4, v, h - 0.6), "C9853A", { collide = false, shadow = false })
			end
		end
	end,
	function(at, d) -- Jelly Bounce
		local top = 12 + d * 1.6
		local colors = { "FF3D7F", "7ED957", "9B6BFF", "FF8A3D", "33C3FF" }
		local function jelly(u, v, h)
			step(u, v, h, 8, 8, { launch = BOUNCE })
			part(course, "Jelly", Vector3.new(3, 9, 9), at(u, v, h - 1.5) * UPRIGHT, colors[d], { shape = CYLINDER, transparency = 0.15, attributes = { Bounce = BOUNCE } })
			part(course, "JellyShine", Vector3.new(0.2, 5, 5), at(u, v, h + 0.05) * UPRIGHT, "FFFFFF", { shape = CYLINDER, transparency = 0.5, collide = false, shadow = false })
		end
		local function plate(u, v, h)
			step(u, v, h, 7, 7)
			part(course, "Plate", Vector3.new(1.2, 9, 9), at(u, v, h - 0.6) * UPRIGHT, "FFFFFF", { shape = CYLINDER })
			part(course, "PlateRing", Vector3.new(1.25, 6, 6), at(u, v, h - 0.6) * UPRIGHT, colors[d], { shape = CYLINDER, collide = false })
		end
		jelly(15, 0, 1)
		plate(30, side(d) * 5, top)
		jelly(43, 0, 5)
		plate(53, side(d + 1) * 3, 5 + top * 0.5)
	end,
	function(at, d) -- Sliding Biscuits
		local size = 10 - d * 0.5
		local place = spread(3, size)
		for i = 1, 3 do
			local h = RISE * i / 4
			step(place(i), 0, h, size, size)
			part(course, "Biscuit", Vector3.new(size, 1.4, size), at(place(i), 0, h - 0.7), i % 2 == 0 and "FFD98A" or "D9964A",
				{ attributes = { Motion = "Slide", Distance = 6 + d * 1.6, Period = 5.4 - d * 0.4, Phase = i / 3 } })
		end
	end,
	function(at, d) -- Rolling Pin Run
		local place = spread(3, 12)
		for i = 1, 3 do
			local h = RISE * i / 4
			step(place(i), 0, h, 12, 14)
			part(course, "Board", Vector3.new(14, 1.4, 12), at(place(i), 0, h - 0.7), "E8B277", { material = Enum.Material.WoodPlanks })
			part(course, "Pole", Vector3.new(3, 1.4, 1.4), at(place(i), 0, h + 1.5) * UPRIGHT, "FFFFFF", { shape = CYLINDER })
			part(course, "RollingPin", Vector3.new(13, 1.6, 1.6), at(place(i), 0, h + 1.2), "FF4D4D",
				{ shape = CYLINDER, collide = false, attributes = { Motion = "Spin", Period = side(i) * (5 - d * 0.45), Phase = i / 3, Hazard = true } })
		end
	end,
	function(at, d) -- Vanishing Marshmallows
		local size = 8.6 - d * 0.4
		local place = spread(4, size)
		for i = 1, 4 do
			local v, h = side(i) * d * 0.7, RISE * i / 5
			step(place(i), v, h, size, size)
			part(course, "Marshmallow", Vector3.new(size, 3, size), at(place(i), v, h - 1.5), i % 2 == 0 and "FFB4CF" or "FFFFFF",
				{ attributes = { Motion = "Blink", Period = 5 - d * 0.3, Phase = i % 2 / 2 } })
		end
	end,
	function(at, d) -- Chocolate Conveyors
		local place = spread(2, 20)
		for i = 1, 2 do
			local h = RISE * i / 3
			step(place(i), 0, h, 20, 10)
			part(course, "Conveyor", Vector3.new(10, 1.4, 20), at(place(i), 0, h - 0.7), "6B3A1E", { attributes = { Push = side(i) * (5 + d * 1.4) } })
			for s = -2, 2 do
				part(course, "Stripe", Vector3.new(10.05, 1.42, 1), at(place(i) + s * 4, 0, h - 0.7), "A9693A", { collide = false, shadow = false })
			end
			for s = 1, d < 3 and 1 or 2 do
				part(course, "HotChilli", Vector3.new(4.6, 2.2, 1.8), at(place(i) + (s - 1.5) * 9 + (d < 3 and 4.5 or 0), side(s + i) * 2.7, h + 1.1), "FF2E2E",
					{ material = Enum.Material.Neon, collide = false, attributes = { Hazard = true } })
			end
		end
	end,
	function(at, d) -- Crumbling Crackers
		local n, size = d < 4 and 5 or 4, 7.4 - d * 0.45
		local place = spread(n, size)
		for i = 1, n do
			local v, h = side(i) * (1 + d * 0.5), RISE * i / (n + 1)
			step(place(i), v, h, size, size)
			part(course, "Cracker", Vector3.new(size, 1, size), at(place(i), v, h - 0.5), "FFC861", { attributes = { Crumble = 0.9 - d * 0.08 } })
		end
	end,
	function(at, d) -- Candy Cane Climb
		local top = 16 + d * 2
		step(14, 0, 2, 10, 10)
		cookie(at, 14, 0, 2, 11)
		part(course, "Ladder", Vector3.new(2, top, 2), at(19, 0, 2 + top / 2), "FF3B53", { class = "TrussPart" })
		step(25, 0, top, 9, 10, { climb = true })
		part(course, "Ledge", Vector3.new(10, 1.6, 9.8), at(25, 0, top - 0.8), "FFFFFF")
		local size = 5.6 - d * 0.35
		for i = 1, 3 do -- candy cane tops, stepping back down
			local u, v, h = 26 + i * 9.2, side(i) * (1 + d * 0.5), top - (top - RISE) * i / 4
			step(u, v, h, size * 0.8, size * 0.8)
			for s = 0, 4 do
				part(course, "Cane", Vector3.new(4, size, size), at(u, v, h - 2 - s * 4) * UPRIGHT, s % 2 == 0 and "FF3B53" or "FFFFFF", { shape = CYLINDER })
			end
		end
	end,
}
kinds[10] = function(at, d) -- Giant's Breakfast: the best bits again, harder
	kinds[({ 4, 6, 7, 8, 5 })[d]](at, 5)
end
kinds[11] = function(at, d) -- Toaster Pop: toast riding up and down
	local size = 9.5 - d * 0.4
	local place = spread(3, size)
	for i = 1, 3 do
		local h = RISE * i / 4
		step(place(i), 0, h, size, size)
		part(course, "Toast", Vector3.new(size, 1.6, size), at(place(i), 0, h - 0.8), "E8A95B", { attributes = { Motion = "Lift", Distance = 3 + d * 0.7, Period = 5 - d * 0.25, Phase = i / 3 } })
		part(course, "Butter", Vector3.new(size * 0.45, 0.2, size * 0.45), at(place(i), 0, h + 0.1), "FFF08A", { collide = false, shadow = false, attributes = { Motion = "Lift", Distance = 3 + d * 0.7, Period = 5 - d * 0.25, Phase = i / 3 } })
	end
end
kinds[12] = function(at, d) -- Spinning Plates: the floor turns under you
	local place = spread(2, 18)
	for i = 1, 2 do
		local h = RISE * i / 3
		step(place(i), 0, h, 15, 15)
		part(course, "TurnPlate", Vector3.new(1.4, 18, 18), at(place(i), 0, h - 0.7) * UPRIGHT, "FFFFFF", { shape = CYLINDER, attributes = { Motion = "Turn", Period = side(i) * (7 - d * 0.6), Phase = 0 } })
		part(course, "PlatePattern", Vector3.new(1.45, 12, 3), at(place(i), 0, h - 0.7) * UPRIGHT, "33C3FF", { collide = false, shadow = false, attributes = { Motion = "Turn", Period = side(i) * (7 - d * 0.6), Phase = 0 } })
		part(course, "HotChilli", Vector3.new(2 + d * 0.5, 3, 2 + d * 0.5), at(place(i), 0, h + 1.5), "FF2E2E", { material = Enum.Material.Neon, collide = false, attributes = { Hazard = true } })
	end
end
kinds[13] = function(at, d) -- Liquorice Tightrope
	local place = spread(2, 21)
	local width = 2.2 - d * 0.14
	for i = 1, 2 do
		local h, v = RISE * i / 3, side(i) * d * 0.6
		step(place(i), v, h, 21, width)
		part(course, "Liquorice", Vector3.new(width, 1.2, 21), at(place(i), v, h - 0.6), i == 1 and "3A2A4A" or "E5283F")
	end
end
kinds[14] = function(at, d) -- Sugar Pillars
	local n, size = d < 3 and 5 or 4, 5 - d * 0.25
	local place = spread(n, size)
	for i = 1, n do
		local v, h = side(i) * (2 + d * 0.5), RISE * i / (n + 1)
		step(place(i), v, h, size * 0.8, size * 0.8)
		part(course, "Pillar", Vector3.new(26, size, size), at(place(i), v, h - 13) * UPRIGHT, ({ "FF9CCB", "9BE8FF", "FFE680", "C6A6FF" })[i % 4 + 1], { shape = CYLINDER })
		part(course, "PillarTop", Vector3.new(0.5, size + 0.6, size + 0.6), at(place(i), v, h - 0.25) * UPRIGHT, "FFFFFF", { shape = CYLINDER, collide = false })
	end
end
kinds[15] = function(at, d) -- Chilli Dodge: hot chillies slide across a long board
	step(RUN / 2 + PAD / 2, 0, RISE / 2, 44, 14)
	part(course, "Board", Vector3.new(14, 1.6, 44), at(RUN / 2 + PAD / 2, 0, RISE / 2 - 0.8), "B98AFF")
	for i = 1, 2 + (d > 2 and 1 or 0) do
		local u = 11 + i * (d > 2 and 11 or 14)
		part(course, "HotChilli", Vector3.new(5, 2, 2), at(u, 0, RISE / 2 + 1), "FF2E2E", { material = Enum.Material.Neon, collide = false,
			attributes = { Hazard = true, Motion = "Slide", Distance = 4.5, Period = 4.2 - d * 0.3, Phase = i / 3 } })
	end
end
kinds[16] = function(at, d) -- Jelly Towers: bounce, bounce, bounce
	local size = 10 - d * 0.5
	for i = 1, 3 do
		local u, v, h = 15 + (i - 1) * 18, side(i) * d * 0.8, 2 + (i - 1) * (5 + d * 0.8)
		step(u, v, h, size * 0.85, size * 0.85, { launch = BOUNCE })
		part(course, "Jelly", Vector3.new(14, size, size), at(u, v, h - 7) * UPRIGHT, ({ "FF3D7F", "7ED957", "9B6BFF" })[i], { shape = CYLINDER, transparency = 0.15, attributes = { Bounce = BOUNCE } })
	end
end
kinds[17] = function(at, d) -- Swinging Wafers
	local place = spread(3, 13)
	for i = 1, 3 do
		local h = RISE * i / 4
		step(place(i), 0, h, 11, 4)
		part(course, "SwingWafer", Vector3.new(4.6 - d * 0.2, 1.4, 13), at(place(i), 0, h - 0.7), i % 2 == 0 and "FFB4CF" or "FFD98A",
			{ attributes = { Motion = "Swing", Distance = 25 + d * 6, Period = 5.5 - d * 0.3, Phase = i / 3 } })
	end
end
kinds[18] = function(at, d) -- Marshmallow Storm
	kinds[6](at, 5 + d * 0.5)
end
kinds[19] = function(at, d) -- Cracker Dash
	kinds[({ 8, 7, 14, 8, 7 })[d]](at, 5)
end
kinds[20] = function(at, d) -- Cherry On Top
	kinds[({ 15, 11, 17, 16, 13 })[d]](at, 5)
end

------------------------------------------------------------------ lay the course round the tower
local function checkpoint(number, cf, size)
	local p = part(checkpoints, tostring(number), Vector3.new(size, 2, size), cf * CFrame.new(0, -1, 0), "35C25F", { attributes = { Stage = number } })
	part(scenery, "Trim", Vector3.new(size + 1.6, 1.2, size + 1.6), cf * CFrame.new(0, -1.6, 0), "FFFFFF")
	for _, s in { -1, 1 } do
		part(scenery, "Flagpole", Vector3.new(0.6, 9, 0.6), cf * CFrame.new(s * (size / 2 - 0.4), 4.5, 0), "FFFFFF")
		part(scenery, "Flag", Vector3.new(0.3, 2.6, 4), cf * CFrame.new(s * (size / 2 - 0.4), 7.6, 2), "FF4F9A", { collide = false })
	end
	return p
end

local half = SIDE / 2
local function sectionFrame(k) -- where a section starts, facing along it
	return CFrame.new(CENTRE + Vector3.new(0, (k - 1) * PER * RISE, 0)) * CFrame.Angles(0, -(k - 1) * rad(90), 0) * CFrame.new(-half, 0, half)
end

local padColors = { "35C25F", "33C3FF", "FF4F9A", "F08A00", "7A4BE0" }
local start = checkpoint(0, sectionFrame(1), 20)
sign(start, "GIANT OBBY", 16, 26, "FFD93B")
for k, name in Config.Obby.Sections do
	local frame = sectionFrame(k)
	for d = 1, PER do
		local base = frame * CFrame.new(0, (d - 1) * RISE, -(d - 1) * STAGE)
		local function at(u, v, h)
			return base * CFrame.new(v, h, -u)
		end
		last = nil
		step(0, 0, 0, PAD, PAD)
		kinds[k](at, d)
		step(STAGE, 0, RISE, PAD, PAD)
		local number = (k - 1) * PER + d
		local p = checkpoint(number, at(STAGE, 0, RISE), d == PER and 20 or PAD)
		p.Color = Color3.fromHex(padColors[(k - 1) % #padColors + 1])
		if d == PER and Config.Obby.Sections[k + 1] then
			sign(p, Config.Obby.Sections[k + 1], 15, 30, "FFE680")
		else
			sign(p, tostring(number), 11, 10)
		end
	end
end

------------------------------------------------------------------ the cake tower in the middle, and the prize
local floorY = -233 * Config.Scale
local topY = #Config.Obby.Sections * PER * RISE
local icing = { "FFB4CF", "FFF6E0", "BFF0FF", "D9C2FF", "FFE69A", "C9F5B0" }
local y, tier = floorY, 0
while y < topY - 30 do
	local radius, height = 128 - tier * 3.5, 90
	part(scenery, "Cake", Vector3.new(height, radius * 2, radius * 2), CFrame.new(CENTRE.X, y + height / 2, CENTRE.Z) * UPRIGHT, icing[tier % #icing + 1], { shape = CYLINDER })
	part(scenery, "Icing", Vector3.new(12, radius * 2 + 6, radius * 2 + 6), CFrame.new(CENTRE.X, y + height - 6, CENTRE.Z) * UPRIGHT, "FFFFFF", { shape = CYLINDER })
	for i = 1, 14 do
		local a = i / 14 * math.pi * 2
		part(scenery, "Drip", Vector3.new(16, 16, 16), CFrame.new(CENTRE + Vector3.new(cos(a) * (radius - 2), y + height - 14, sin(a) * (radius - 2))), "FFFFFF", { shape = BALL, shadow = false })
		part(scenery, "Sweet", Vector3.new(11, 11, 11), CFrame.new(CENTRE + Vector3.new(cos(a + 0.2) * radius, y + 34, sin(a + 0.2) * radius)), icing[(i + tier) % #icing + 1], { shape = BALL, shadow = false, material = Enum.Material.Glass })
	end
	y += height
	tier += 1
end
part(scenery, "Cherry", Vector3.new(80, 80, 80), CFrame.new(CENTRE.X, y + 34, CENTRE.Z), "FF2E4C", { shape = BALL })
part(scenery, "Stalk", Vector3.new(6, 46, 6), CFrame.new(CENTRE.X + 6, y + 92, CENTRE.Z) * CFrame.Angles(0, 0, rad(-14)), "3FBF4F")

-- giant sign facing the table, so everyone knows it's there
local board = part(scenery, "TowerSign", Vector3.new(6, 90, 240), CFrame.new(CENTRE.X - 136, 270, CENTRE.Z), "FF4F9A")
part(scenery, "TowerSignEdge", Vector3.new(4, 102, 252), CFrame.new(CENTRE.X - 134, 270, CENTRE.Z), "FFD93B", { material = Enum.Material.Neon })
local face = Instance.new("SurfaceGui")
face.Face = Enum.NormalId.Left
face.CanvasSize = roblox.Vector2.new(1200, 450)
face.Parent = board
local words = Instance.new("TextLabel")
words.Name = "Label"
words.Size = UDim2.fromScale(0.94, 0.9)
words.Position = UDim2.fromScale(0.03, 0.05)
words.BackgroundTransparency = 1
words.Text = "GIANT OBBY\n" .. Config.Obby.Stages .. " STAGES"
words.TextScaled = true
words.TextColor3 = Color3.new(1, 1, 1)
words.FontFace = roblox.Font.fromEnum(Enum.Font.FredokaOne)
words.Parent = face

local finish = sectionFrame(#Config.Obby.Sections) * CFrame.new(0, PER * RISE, -SIDE)
part(scenery, "TrophyBase", Vector3.new(3, 9, 9), finish * CFrame.new(0, 1.5, -5) * UPRIGHT, "7A4BE0", { shape = CYLINDER })
part(scenery, "TrophyStem", Vector3.new(6, 2, 2), finish * CFrame.new(0, 6, -5) * UPRIGHT, "FFC928", { shape = CYLINDER, material = Enum.Material.Foil })
part(scenery, "TrophyCookie", Vector3.new(2.4, 14, 14), finish * CFrame.new(0, 15, -5) * CFrame.Angles(0, rad(90), 0), "FFC928", { shape = CYLINDER, material = Enum.Material.Foil })
for i = 1, 6 do
	local a, r = i * 2.4, 2.3 * math.sqrt(i)
	part(scenery, "TrophyChip", Vector3.new(2.2, 2.2, 2.2), finish * CFrame.new(cos(a) * r, 15 + sin(a) * r, -3.9), "B07A00", { shape = BALL })
end

if not fs.isDir("build") then fs.writeDir("build") end
fs.writeFile("build/Obby.rbxm", roblox.serializeModel({ obby }))
print(string.format("obby built: %d jumps checked, hardest uses %d%% of a full jump, %d parts, %d studs tall",
	jumps, hardest * 100, #obby:GetDescendants(), topY))
