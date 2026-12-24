-- lune run map/build
-- Builds the whole kitchen-table world into build/Map.rbxm so it can be seen and edited in Studio.
local fs = require("@lune/fs")
local roblox = require("@lune/roblox")
local Config = require("../src/shared/Config")

local Instance, Vector3, CFrame, Color3, Enum = roblox.Instance, roblox.Vector3, roblox.CFrame, roblox.Color3, roblox.Enum
local UDim2, UDim, Vector2 = roblox.UDim2, roblox.UDim, roblox.Vector2
local rad, sin, cos = math.rad, math.sin, math.cos

-- Everything below is laid out at normal size, then scaled up at the end.
local K = Config.Scale
local SIZE, STEP = Config.AreaSize / K, Config.AreaSpacing / K
local HALF = SIZE / 2
local COUNT = #Config.Areas

-- Same layout every build
local seed = 7
local function rnd(a, b)
	seed = (seed * 16807) % 2147483647
	return a + (b - a) * seed / 2147483647
end

local map = Instance.new("Folder")
map.Name = "Map"

local function folder(name, parent)
	local f = Instance.new("Folder")
	f.Name = name
	f.Parent = parent
	return f
end

local function part(parent, name, size, at, color, opts)
	opts = opts or {}
	local p = Instance.new("Part")
	p.Name = name
	p.Anchored = true
	p.Size = size
	p.CFrame = typeof(at) == "Vector3" and CFrame.new(at) or at
	p.Color = Color3.fromHex(color)
	p.Material = opts.material or Enum.Material.SmoothPlastic
	p.Shape = opts.shape or Enum.PartType.Block
	p.Transparency = opts.transparency or 0
	p.CanCollide = opts.collide ~= false
	p.CastShadow = opts.shadow ~= false
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end

local UP = CFrame.Angles(0, 0, rad(90)) -- cylinders lie along X, so stand them up
local function disc(parent, name, radius, height, pos, color, opts)
	opts = opts or {}
	opts.shape = Enum.PartType.Cylinder
	return part(parent, name, Vector3.new(height, radius * 2, radius * 2), CFrame.new(pos) * UP, color, opts)
end
local function ball(parent, name, d, pos, color, opts)
	opts = opts or {}
	opts.shape = Enum.PartType.Ball
	return part(parent, name, Vector3.new(d, d, d), pos, color, opts)
end

local function label(parent, text, color)
	local t = Instance.new("TextLabel")
	t.Name = "Label"
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundTransparency = 1
	t.Text = text
	t.TextColor3 = Color3.fromHex(color or "FFFFFF")
	t.TextScaled = true
	t.FontFace = roblox.Font.fromEnum(Enum.Font.FredokaOne)
	t.Parent = parent
	local s = Instance.new("UIStroke")
	s.Thickness = 4
	s.Color = Color3.fromHex("5A2E12")
	s.Parent = t
	return t
end

local function floating(parent, text, height, color)
	local b = Instance.new("BillboardGui")
	b.Name = "Sign"
	b.Size = UDim2.new(16, 0, 5, 0)
	b.StudsOffsetWorldSpace = Vector3.new(0, height, 0)
	b.MaxDistance = 260
	b.Parent = parent
	label(b, text, color)
end

local keepOut = folder("KeepOut", map)
local function keep(x, z, radius)
	local v = Instance.new("Vector3Value")
	v.Value = Vector3.new(x, radius, z)
	v.Parent = keepOut
end

local function cookie(parent, radius, pos, tilt)
	local cf = CFrame.new(pos) * (tilt or CFrame.new())
	local h = radius * 0.28
	part(parent, "Cookie", Vector3.new(h, radius * 2, radius * 2), cf * UP, "D9964A", { shape = Enum.PartType.Cylinder, material = Enum.Material.Sand })
	for i = 1, 9 do
		local a, r = i * 2.4, radius * 0.27 * math.sqrt(i)
		local d = radius * 0.24
		part(parent, "Chip", Vector3.new(d, d, d), cf * CFrame.new(cos(a) * r, h * 0.48, sin(a) * r), "4A2512",
			{ shape = Enum.PartType.Ball, collide = false })
	end
end

------------------------------------------------------------------ table
local length = STEP * COUNT + 60
local middle = -(COUNT - 1) * STEP / 2
part(map, "Table", Vector3.new(SIZE + 110, 12, length), Vector3.new(0, -7, middle), "C98A54", { material = Enum.Material.WoodPlanks })
for _, x in { -60, 60 } do
	for _, z in { 20, middle * 2 - 20 } do
		part(map, "Leg", Vector3.new(26, 220, 26), Vector3.new(x, -123, z), "A96C3C", { material = Enum.Material.Wood })
	end
end
part(map, "KitchenFloor", Vector3.new(1600, 4, 1900), Vector3.new(0, -235, middle), "8FE3D0", { material = Enum.Material.Marble })
local kitchen = folder("Kitchen", map)
for ix = -4, 3 do -- big floor tiles
	for iz = -5, 4 do
		if (ix + iz) % 2 == 0 then
			part(kitchen, "Tile", Vector3.new(198, 1, 188), Vector3.new(ix * 200 + 100, -232.6, middle + iz * 190 + 95), "F4FFFB", { shadow = false, material = Enum.Material.Marble })
		end
	end
end
local backZ = middle * 2 - 405
-- left wall with a sunny window
local wx = -780
part(kitchen, "SideWall", Vector3.new(8, 760, 1900), Vector3.new(wx, 140, middle), "BFE9FF", { shadow = false })
part(kitchen, "WindowSky", Vector3.new(4, 380, 620), Vector3.new(wx + 6, 210, middle + 60), "8FD8FF", { material = Enum.Material.Neon, shadow = false })
part(kitchen, "Sun", Vector3.new(3, 120, 120), Vector3.new(wx + 9, 300, middle - 100), "FFE45C", { material = Enum.Material.Neon, shape = Enum.PartType.Cylinder, shadow = false })
for _, c in { { 250, 170 }, { 180, 250 }, { 330, 20 } } do
	for k = -1, 1 do
		part(kitchen, "Cloud", Vector3.new(4, 60 - math.abs(k) * 18, 90), Vector3.new(wx + 10, c[1], middle + c[2] + k * 52), "FFFFFF", { shadow = false, shape = Enum.PartType.Cylinder })
	end
end
for _, b in { { 0, 400, 24, 660 }, { 0, 20, 34, 700 } } do
	part(kitchen, "WindowFrame", Vector3.new(20, b[3], b[4]), Vector3.new(wx + 12, b[2], middle + 60), "FFFFFF", { shadow = false })
end
for _, z in { -310, 0, 310 } do
	part(kitchen, "WindowFrame", Vector3.new(16, 380, 20), Vector3.new(wx + 12, 210, middle + 60 + z), "FFFFFF", { shadow = false })
end
for _, z in { -370, 370 } do
	for k = 0, 3 do
		part(kitchen, "Curtain", Vector3.new(26, 440, 26), CFrame.new(wx + 24, 200, middle + 60 + z + (k - 1.5) * 22) * UP, k % 2 == 0 and "FF8DB8" or "FFB4CF", { shadow = false, material = Enum.Material.Fabric })
	end
end
-- cupboards and worktop along the back
for i = -3, 3 do
	if math.abs(i) > 0 then
		local x = i * 200
		part(kitchen, "Cupboard", Vector3.new(190, 210, 90), Vector3.new(x, -128, backZ + 46), "FF9CCB", { shadow = false })
		part(kitchen, "CupboardDoor", Vector3.new(166, 180, 6), Vector3.new(x, -128, backZ + 93), "FFC4E0", { shadow = false })
		ball(kitchen, "Knob", 14, Vector3.new(x + 60, -90, backZ + 98), "FFD93B", { shadow = false })
		part(kitchen, "WallCupboard", Vector3.new(190, 170, 60), Vector3.new(x, 330, backZ + 30), "7FD8E8", { shadow = false })
		part(kitchen, "WallCupboardDoor", Vector3.new(166, 146, 6), Vector3.new(x, 330, backZ + 62), "B5EEF7", { shadow = false })
		ball(kitchen, "Knob", 12, Vector3.new(x - 56, 280, backZ + 66), "FFD93B", { shadow = false })
	end
end
part(kitchen, "Worktop", Vector3.new(1420, 14, 104), Vector3.new(0, -16, backZ + 52), "FFF6E0", { material = Enum.Material.Marble, shadow = false })
for i, x in { -560, -470, -380, 420, 510 } do -- storage jars on the worktop
	disc(kitchen, "StoreJar", 32, 80, Vector3.new(x, 32, backZ + 52), ({ "FF4F9A", "FFD93B", "7ED957", "33C3FF", "FF8A3D" })[i], { shadow = false })
	disc(kitchen, "StoreLid", 34, 16, Vector3.new(x, 78, backZ + 52), "FFFFFF", { shadow = false })
end
-- lamps hanging over the table
for _, z in { -60, middle } do -- none near the giant, so nothing hides his face
	part(kitchen, "LampCord", Vector3.new(3, 260, 3), Vector3.new(0, 470, z), "5A2E12", { shadow = false })
	disc(kitchen, "LampShade", 44, 26, Vector3.new(0, 338, z), "FF4F9A", { shadow = false })
	disc(kitchen, "LampShade", 28, 20, Vector3.new(0, 360, z), "FF7FB5", { shadow = false })
	ball(kitchen, "Bulb", 40, Vector3.new(0, 326, z), "FFF4C2", { material = Enum.Material.Neon, shadow = false })
end
-- breakfast things on the table, either side of the fence
disc(kitchen, "Mug", 17, 36, Vector3.new(-96, 17, -40), "33C3FF")
disc(kitchen, "Cocoa", 15, 1, Vector3.new(-96, 35.2, -40), "6B3A1E", { shadow = false })
for i, s in { { -100, -36 }, { -92, -46 }, { -95, -32 } } do
	part(kitchen, "MiniMallow", Vector3.new(7, 6, 7), CFrame.new(s[1], 36, s[2]) * CFrame.Angles(0, i, 0), i == 2 and "FFB4CF" or "FFFFFF")
end
part(kitchen, "MilkCarton", Vector3.new(34, 74, 34), Vector3.new(-96, 36, -190), "FFFFFF")
part(kitchen, "MilkStripe", Vector3.new(34.6, 24, 34.6), Vector3.new(-96, 32, -190), "33C3FF")
for _, s in { -1, 1 } do
	part(kitchen, "MilkRoof", Vector3.new(34, 3, 25), CFrame.new(-96, 81, -190 + s * 8.5) * CFrame.Angles(rad(s * 45), 0, 0), "BFE9FF")
end
for i, s in { { -92, -330, "FF4F9A" }, { -104, -380, "7A4BE0" } } do -- salt and pepper
	disc(kitchen, "Shaker", 13, 40, Vector3.new(s[1], 19, s[2]), s[3])
	ball(kitchen, "ShakerTop", 27, Vector3.new(s[1], 40, s[2]), "E8EEF5", { material = Enum.Material.Metal })
end
part(map, "KitchenWall", Vector3.new(1700, 760, 8), Vector3.new(0, 140, middle * 2 - 420), "FFE3A8")
for i = -7, 7 do
	part(map, "WallStripe", Vector3.new(46, 760, 2), Vector3.new(i * 104, 140, middle * 2 - 415), "FFC4D6", { shadow = false })
end

-- wafer fence so nobody walks off the table
local walls = folder("Walls", map)
for _, side in { -1, 1 } do
	local x = side * (HALF + 5)
	local n = 0
	for z = HALF, middle * 2 - HALF, -13 do
		n += 1
		part(walls, "Wafer", Vector3.new(4, 11 + (n % 2) * 3, 11), Vector3.new(x, 5, z - 5), n % 2 == 0 and "FFB4CF" or "FFD98A")
	end
	part(walls, "Barrier", Vector3.new(2, 90, length), Vector3.new(side * (HALF + 3), 40, middle), "FFFFFF", { transparency = 1, shadow = false })
end
for _, z in { HALF + 3, middle * 2 - HALF - 3 } do
	part(walls, "Barrier", Vector3.new(SIZE + 20, 90, 2), Vector3.new(0, 40, z), "FFFFFF", { transparency = 1, shadow = false })
end

------------------------------------------------------------------ areas
local areas = folder("Areas", map)
local gates = folder("Gates", map)
local jars = folder("Jars", map)
local shops = folder("Shops", map)

local themes = {
	function(f, z) -- picnic blanket
		local tile = SIZE / 10
		for ix = 0, 9 do
			for iz = 0, 9 do
				if (ix + iz) % 2 == 0 then
					part(f, "Check", Vector3.new(tile, 0.2, tile), Vector3.new(-HALF + tile * (ix + 0.5), 0.05, z - HALF + tile * (iz + 0.5)), "FF5A5F", { shadow = false, material = Enum.Material.Fabric })
				end
			end
		end
		cookie(f, 13, Vector3.new(-42, 6, z - 42), CFrame.Angles(rad(20), 0.4, 0))
		keep(-42, z - 42, 15)
		-- strawberry
		ball(f, "Strawberry", 16, Vector3.new(44, 7, z - 44), "FF2E4C")
		for i = 1, 5 do
			part(f, "Leaf", Vector3.new(7, 1, 3), CFrame.new(44, 14.6, z - 44) * CFrame.Angles(0, i * 1.257, rad(-18)) * CFrame.new(3, 0, 0), "3FBF4F")
		end
		keep(44, z - 44, 10)
	end,
	function(f, z) -- choc chip canyon
		for i, s in { { -48, -44, 13 }, { 50, -40, 15 }, { -50, 46, 11 }, { 46, 46, 12 }, { 0, -30, 10 } } do
			local x, dz, r = s[1], s[2], s[3]
			for level = 0, 2 do
				cookie(f, r - level * 2.2, Vector3.new(x + rnd(-1, 1), r * 0.14 + level * r * 0.27, z + dz))
			end
			keep(x, z + dz, r + 2)
		end
		for _ = 1, 14 do
			local x, dz = rnd(-60, 60), rnd(-60, 60)
			disc(f, "ChocSpot", rnd(3, 6), 0.2, Vector3.new(x, 0.06, z + dz), "8A4B24", { shadow = false })
		end
	end,
	function(f, z) -- sprinkle beach
		local colors = { "FF4F9A", "33C3FF", "FFD93B", "7ED957", "9B6BFF", "FF8A3D" }
		disc(f, "Sea", 34, 0.3, Vector3.new(-30, 0.08, z - 30), "4FD3FF", { shadow = false })
		disc(f, "Foam", 37, 0.2, Vector3.new(-30, 0.05, z - 30), "FFFFFF", { shadow = false })
		for i = 1, 46 do
			part(f, "Sprinkle", Vector3.new(5, 1.4, 1.4), CFrame.new(rnd(-62, 62), 0.3, z + rnd(-62, 62)) * CFrame.Angles(0, rnd(0, 6), 0), colors[i % 6 + 1],
				{ shape = Enum.PartType.Cylinder, collide = false })
		end
		for i, s in { { 46, -46 }, { 48, 44 }, { -48, 48 } } do -- lollipop palm trees
			local x, dz = s[1], s[2]
			part(f, "Stick", Vector3.new(2, 24, 2), Vector3.new(x, 12, z + dz), "FFFFFF")
			part(f, "Lolly", Vector3.new(4, 18, 18), CFrame.new(x, 30, z + dz) * CFrame.Angles(0, rad(90), 0), colors[i], { shape = Enum.PartType.Cylinder })
			part(f, "LollyRing", Vector3.new(4.4, 10, 10), CFrame.new(x, 30, z + dz) * CFrame.Angles(0, rad(90), 0), "FFFFFF", { shape = Enum.PartType.Cylinder })
			part(f, "LollyDot", Vector3.new(4.8, 5, 5), CFrame.new(x, 30, z + dz) * CFrame.Angles(0, rad(90), 0), colors[i], { shape = Enum.PartType.Cylinder })
			keep(x, z + dz, 4)
		end
	end,
	function(f, z) -- jam lagoon
		for _, s in { { -26, -34, 25 }, { 30, 4, 20 }, { -30, 40, 17 }, { 28, -46, 13 } } do
			disc(f, "Jam", s[3], 0.3, Vector3.new(s[1], 0.08, z + s[2]), "FF3D7F", { shadow = false, material = Enum.Material.Glass })
			disc(f, "JamShine", s[3] * 0.35, 0.34, Vector3.new(s[1] - s[3] * 0.4, 0.09, z + s[2] - s[3] * 0.3), "FFA3C4", { shadow = false })
		end
		for _, s in { { -50, -50, "9B6BFF" }, { 50, -48, "FF8A3D" }, { 50, 48, "FF3D7F" } } do -- jam jars
			local x, dz = s[1], s[2]
			disc(f, "JamJar", 9, 18, Vector3.new(x, 9, z + dz), s[3])
			disc(f, "JarLabel", 9.2, 8, Vector3.new(x, 9, z + dz), "FFF6E0")
			disc(f, "Lid", 9.8, 4, Vector3.new(x, 20, z + dz), "FFFFFF")
			keep(x, z + dz, 11)
		end
	end,
	function(f, z) -- golden vault
		for i, s in { { -46, -44, 15 }, { 46, -44, 15 }, { -50, 48, 9 }, { 50, 48, 9 } } do
			for level = 0, 3 do
				disc(f, "GoldCoin", s[3] - level * 1.5, s[3] * 0.3, Vector3.new(s[1], s[3] * (0.15 + 0.3 * level), z + s[2]), level % 2 == 0 and "FFC928" or "FFE680", { material = Enum.Material.Foil })
			end
			keep(s[1], z + s[2], s[3] + 2)
		end
		for i = 1, 12 do
			local a = i / 12 * math.pi * 2
			disc(f, "Gem", 2.4, 0.3, Vector3.new(cos(a) * 28, 0.06, z + sin(a) * 28), i % 2 == 0 and "FF4F9A" or "33C3FF", { shadow = false, material = Enum.Material.Neon })
		end
	end,
}
local floors = { "FFF4EC", "E8B277", "FFE69A", "FFD0E3", "FFC23D" }

for i, info in Config.Areas do
	local z = -(i - 1) * STEP
	local f = folder(tostring(i), areas)
	part(f, "Floor", Vector3.new(SIZE + 6, 1, STEP), Vector3.new(0, -0.5, z), floors[i], { material = ({ Enum.Material.Fabric, Enum.Material.Sand, Enum.Material.Sand, Enum.Material.SmoothPlastic, Enum.Material.Foil })[i] })
	themes[i](f, z)

	-- sell jar
	local jx, sx = -46, 46
	local pad = disc(jars, "Jar" .. i, 9, 0.6, Vector3.new(jx, 0.35, z), "4BE37A", { material = Enum.Material.Neon, collide = false })
	pad:SetAttribute("Area", i)
	disc(f, "GlassJar", 5.5, 13, Vector3.new(jx - 13, 6.5, z), "BDEBFF", { transparency = 0.5, material = Enum.Material.Glass })
	disc(f, "JarFill", 4.8, 7, Vector3.new(jx - 13, 3.8, z), "D9964A")
	disc(f, "JarLid", 6.2, 2.4, Vector3.new(jx - 13, 14, z), "FF4F9A")
	floating(pad, "SELL CRUMBS", 17, "7CFF9E")
	keep(jx, z, 11)
	keep(jx - 13, z, 8)

	-- upgrade stall
	local stall = disc(shops, "Shop" .. i, 9, 0.6, Vector3.new(sx, 0.35, z), "A66BFF", { material = Enum.Material.Neon, collide = false })
	part(f, "Counter", Vector3.new(5, 5, 18), Vector3.new(sx + 13, 2.5, z), "7A4BE0")
	for s = 0, 5 do
		part(f, "Awning", Vector3.new(10, 1, 3.2), CFrame.new(sx + 12, 14, z - 8 + s * 3.2) * CFrame.Angles(0, 0, rad(-14)), s % 2 == 0 and "FFFFFF" or "FF4F9A")
	end
	for _, s in { -8, 8 } do
		part(f, "Post", Vector3.new(1, 14, 1), Vector3.new(sx + 14, 7, z + s), "FFFFFF")
	end
	floating(stall, "UPGRADES", 20, "E3CCFF")
	keep(sx, z, 11)
	keep(sx + 13, z, 11)

	-- candy cane gate into this area
	if i > 1 then
		local gz = z + STEP / 2
		for _, side in { -1, 1 } do
			for s = 0, 7 do
				disc(f, "Cane", 2.6, 4, Vector3.new(side * 60, 2 + s * 4, gz), s % 2 == 0 and "FF3B53" or "FFFFFF")
			end
		end
		part(f, "Banner", Vector3.new(124, 10, 2), Vector3.new(0, 30, gz), "FF4F9A")
		for _, face in { Enum.NormalId.Front, Enum.NormalId.Back } do
			local g = Instance.new("SurfaceGui")
			g.Face = face
			g.CanvasSize = Vector2.new(1240, 100)
			g.Parent = f:FindFirstChild("Banner")
			label(g, info.Name)
		end
		local gate = part(gates, "Gate" .. i, Vector3.new(SIZE + 4, 34, 2), Vector3.new(0, 17, gz), "8F7BFF", { transparency = 0.6, shadow = false })
		gate:SetAttribute("Area", i)
		local g = Instance.new("SurfaceGui")
		g.Name = "Lock"
		g.Face = Enum.NormalId.Back -- faces players walking in from the previous area
		g.CanvasSize = Vector2.new(1340, 340)
		g.Parent = gate
		local t = label(g, "LOCKED")
		t.Size = UDim2.fromScale(0.6, 0.3)
		t.Position = UDim2.fromScale(0.2, 0.42)
	end
end

------------------------------------------------------------------ spawn
local spawn = Instance.new("SpawnLocation")
spawn.Name = "Spawn"
spawn.Anchored = true
spawn.Size = Vector3.new(16, 0.6, 16)
spawn.CFrame = CFrame.new(0, 0.35, 48) -- characters face -Z, down the table towards the giant
spawn.Color = Color3.fromHex("FFD93B")
spawn.Material = Enum.Material.SmoothPlastic
spawn.TopSurface = Enum.SurfaceType.Smooth
spawn.Neutral = true
spawn.Duration = 0
spawn.Parent = map
keep(0, 48, 11)

------------------------------------------------------------------ giant
local giant = folder("Giant", map)
local gz = middle * 2 - HALF - 135
local SKIN, SHIRT, HAT = "FFC79A", "4C8DFF", "FF4F9A"
ball(giant, "Body", 190, Vector3.new(0, 0, gz - 30), SHIRT, { material = Enum.Material.Fabric })
for _, y in { 22, 48 } do
	ball(giant, "Button", 14, Vector3.new(0, y, gz - 30 + math.sqrt(95 ^ 2 - y ^ 2)), "FFD93B")
end
local head = ball(giant, "Head", 120, Vector3.new(0, 135, gz), SKIN)
for _, s in { -1, 1 } do
	ball(giant, "Ear", 30, Vector3.new(s * 60, 135, gz), SKIN)
	ball(giant, "Cheek", 24, Vector3.new(s * 34, 118, gz + 40), "FF9C9C")
	ball(giant, "EyeWhite", 28, Vector3.new(s * 22, 146, gz + 48), "FFFFFF")
	ball(giant, "Pupil", 14, Vector3.new(s * 21, 144, gz + 57), "3A2314")
	ball(giant, "Lid", 31, Vector3.new(s * 22, 146, gz + 48), "F5B688")
	part(giant, "Lash", Vector3.new(22, 2.5, 2.5), CFrame.new(s * 22, 140, gz + 63) * CFrame.Angles(0, 0, rad(s * 6)), "7A4320")
	part(giant, "Brow", Vector3.new(26, 5, 5), CFrame.new(s * 23, 168, gz + 50) * CFrame.Angles(0, 0, rad(s * -10)), "7A4320")
	-- arms resting on the table edge
	part(giant, "Arm", Vector3.new(80, 34, 34), CFrame.new(s * 88, 22, gz + 28) * CFrame.Angles(0, rad(s * 60), 0), SHIRT, { shape = Enum.PartType.Cylinder })
	ball(giant, "Hand", 40, Vector3.new(s * 66, 19, gz + 66), SKIN)
end
ball(giant, "Nose", 26, Vector3.new(0, 128, gz + 62), "FFAE80")
-- a smile made of little pieces, so it curves
for i = -4, 4 do
	part(giant, "Mouth", Vector3.new(7.5, 6, 7), CFrame.new(i * 6, 94 + i * i * 0.7, gz + 46 - i * i * 0.45) * CFrame.Angles(0, 0, rad(i * 8)), "B8433F")
end
for i = 1, 14 do -- messy hair poking out from under the cap
	local a = i / 14 * math.pi * 2
	ball(giant, "Hair", 24, Vector3.new(cos(a) * 54, 164 + (i % 2) * 5, gz - 6 + sin(a) * 52), "8A4B24")
end
for i = 1, 16 do -- frilly collar
	local a = i / 16 * math.pi * 2
	ball(giant, "Collar", 24, Vector3.new(cos(a) * 54, 66, gz - 12 + sin(a) * 48), "FFFFFF")
end
for _, s in { -1, 1 } do
	ball(giant, "Glint", 5, Vector3.new(s * 21 + 2.5, 147, gz + 63.5), "FFFFFF", { shadow = false })
	part(giant, "Cuff", Vector3.new(10, 38, 38), CFrame.new(s * 73, 21, gz + 54) * CFrame.Angles(0, rad(s * 60), 0), "FFFFFF", { shape = Enum.PartType.Cylinder })
	for f = 0, 3 do
		ball(giant, "Finger", 16, Vector3.new(s * (50 + f * 11), 10, gz + 84 - math.abs(f - 1.5) * 3), SKIN)
	end
end
for i = 0, 5 do -- floppy nightcap
	disc(giant, "Cap", 60 - i * 9, 16, Vector3.new(i * i * 1.6, 180 + i * 14, gz - 4), i % 2 == 0 and HAT or "FFFFFF")
end
ball(giant, "Bobble", 30, Vector3.new(58, 266, gz - 4), "FFFFFF")
head:SetAttribute("IsHead", true)

-- big enough to be seen over the gates from the very first area
local GROW = 1.5
for _, p in giant:GetChildren() do
	local from = p.CFrame.Position
	local to = Vector3.new(from.X * GROW, from.Y * GROW, gz + (from.Z - gz) * GROW)
	p.Size *= GROW
	p.CFrame = CFrame.new(to) * CFrame.new(from):Inverse() * p.CFrame
end

-- open eyes start hidden: he begins the game asleep
for _, p in giant:GetChildren() do
	if p.Name == "EyeWhite" or p.Name == "Pupil" or p.Name == "Glint" then
		p.Transparency = 1
	end
end

-- pad that whisks you to the obby
local portal = disc(map, "ObbyPortal", 8, 0.6, Vector3.new(-46, 0.35, 44), "33C3FF", { material = Enum.Material.Neon, collide = false })
floating(portal, "GIANT OBBY", 13, "BFF0FF")
keep(-46, 44, 10)

-- party jar: everybody's sales fill it up together
local party = folder("Party", map)
local px, pz = 0, -48
disc(party, "Glass", 7, 20, Vector3.new(px, 10.5, pz), "DDF6FF", { transparency = 0.6, material = Enum.Material.Glass })
local fill = disc(party, "Fill", 6.2, 18, Vector3.new(px, 9.8, pz), "FFC928", { material = Enum.Material.Neon, shadow = false })
disc(party, "Base", 8.5, 1.6, Vector3.new(px, 0.8, pz), "FF4F9A")
disc(party, "Lid", 7.8, 2.6, Vector3.new(px, 21.6, pz), "FF4F9A")
ball(party, "LidKnob", 4, Vector3.new(px, 24, pz), "FFD93B")
floating(fill, "PARTY JAR", 19, "FFE680")
keep(px, pz, 11)

-- Robux stall
local robux = disc(map, "RobuxPad", 8, 0.6, Vector3.new(46, 0.35, 44), "FFC928", { material = Enum.Material.Neon, collide = false })
part(map, "RobuxCounter", Vector3.new(5, 5, 16), Vector3.new(59, 2.5, 44), "FFC928", { material = Enum.Material.Foil })
for s = 0, 4 do
	part(map, "RobuxAwning", Vector3.new(10, 1, 3.4), CFrame.new(58, 13, 37.2 + s * 3.4) * CFrame.Angles(0, 0, rad(-14)), s % 2 == 0 and "FFFFFF" or "FFC928")
end
for _, s in { -8, 8 } do
	part(map, "RobuxPost", Vector3.new(1, 13, 1), Vector3.new(60, 6.5, 44 + s), "FFFFFF")
end
floating(robux, "EXTRAS SHOP", 19, "FFE680")
keep(46, 44, 10)
keep(59, 44, 10)

-- three leaderboards behind the start pad
local boards = folder("Boards", map)
for i, info in { { "Total", "MOST CRUMBS EVER", "FF4F9A" }, { "Rebirths", "MOST REBIRTHS", "7A4BE0" }, { "Obby", "FASTEST OBBY", "2A9FE0" } } do
	local at = CFrame.new((i - 2) * 38, 15, 65) -- players see the -Z side
	part(boards, "Frame", Vector3.new(34, 30, 1.4), at * CFrame.new(0, 0, 0.8), info[3])
	local b = part(boards, info[1], Vector3.new(31, 27, 1), at, "FFF6E0")
	local g = Instance.new("SurfaceGui")
	g.Name = "Gui"
	g.Face = Enum.NormalId.Front
	g.CanvasSize = Vector2.new(620, 540)
	g.Parent = b
	local title = label(g, info[2])
	title.Name = "Title"
	title.Size = UDim2.new(0.94, 0, 0, 62)
	title.Position = UDim2.new(0.03, 0, 0, 10)
	for row = 1, 10 do
		local t = label(g, row == 1 and "Be the first!" or "", "5A2E12")
		t.Name = "Row" .. row
		t.Size = UDim2.new(0.9, 0, 0, 38)
		t.Position = UDim2.new(0.05, 0, 0, 78 + (row - 1) * 45)
		t.TextXAlignment = Enum.TextXAlignment.Left
		t:FindFirstChild("UIStroke"):Destroy()
	end
end

------------------------------------------------------------------ make it all huge
for _, item in map:GetDescendants() do
	if item:IsA("BasePart") then
		local at = item.CFrame.Position
		item.Size *= K
		item.CFrame = CFrame.new(at * K) * CFrame.new(at):Inverse() * item.CFrame
	elseif item:IsA("Vector3Value") then
		item.Value *= K
	elseif item:IsA("BillboardGui") then
		item.Size = UDim2.fromScale(item.Size.X.Scale * K, item.Size.Y.Scale * K)
		item.StudsOffsetWorldSpace *= K
		item.MaxDistance *= K
	end
end

if not fs.isDir("build") then fs.writeDir("build") end
fs.writeFile("build/Map.rbxm", roblox.serializeModel({ map }))
print("map built:", #map:GetDescendants(), "instances")
