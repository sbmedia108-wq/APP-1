-- Builds the whole map from code.
local World = {}

local function part(parent, name, size, position, color, material, shape)
	local p = Instance.new("Part")
	p.Name = name
	p.Anchored = true
	p.Size = size
	p.Position = position
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	if shape then
		p.Shape = shape
	end
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end

local function sign(parent, text, position, color)
	local anchor = part(parent, "Sign", Vector3.new(1, 1, 1), position, color)
	anchor.Transparency = 1
	anchor.CanCollide = false
	local gui = Instance.new("BillboardGui")
	gui.Size = UDim2.fromScale(24, 5)
	gui.MaxDistance = 160
	gui.Parent = anchor
	local label = Instance.new("TextLabel")
	label.Size = UDim2.fromScale(1, 1)
	label.BackgroundTransparency = 1
	label.Text = text
	label.TextScaled = true
	label.Font = Enum.Font.FredokaOne
	label.TextColor3 = color
	label.TextStrokeTransparency = 0
	label.Parent = gui
end

local function buildGiant(parent, z)
	local giant = Instance.new("Model")
	giant.Name = "Giant"
	giant.Parent = parent
	local skin = Color3.fromRGB(120, 190, 130)
	local shirt = Color3.fromRGB(110, 80, 170)
	local ball = Enum.PartType.Ball
	part(giant, "Body", Vector3.new(46, 46, 46), Vector3.new(0, 20, z), shirt, nil, ball)
	part(giant, "Head", Vector3.new(32, 32, 32), Vector3.new(0, 52, z - 6), skin, nil, ball)
	part(giant, "Nose", Vector3.new(7, 7, 7), Vector3.new(0, 50, z - 23), Color3.fromRGB(230, 120, 120), nil, ball)
	part(giant, "Mouth", Vector3.new(12, 2, 2), Vector3.new(0, 42, z - 19), Color3.fromRGB(70, 30, 40))
	for _, side in { -1, 1 } do
		part(giant, "Foot", Vector3.new(14, 14, 22), Vector3.new(side * 20, 7, z - 24), skin)
		part(giant, "Ear", Vector3.new(9, 9, 9), Vector3.new(side * 17, 54, z - 4), skin, nil, ball)
		part(giant, "Eye", Vector3.new(8, 8, 8), Vector3.new(side * 7, 57, z - 18), Color3.new(1, 1, 1), nil, ball)
		part(giant, "Pupil", Vector3.new(4, 4, 4), Vector3.new(side * 7, 57, z - 21), Color3.new(0, 0, 0), nil, ball)
		part(giant, "Eyelid", Vector3.new(9, 9, 9), Vector3.new(side * 7, 57, z - 19), skin, nil, ball)
	end
	return giant
end

function World.build(config, parent)
	local map = Instance.new("Folder")
	map.Name = "Map"
	map.Parent = parent
	local width, length = config.HallWidth, config.HallLength
	local wall = Color3.fromRGB(120, 95, 85)

	-- Home (z below 0) is always safe.
	part(map, "Home", Vector3.new(width, 2, 60), Vector3.new(0, -1, -30), Color3.fromRGB(255, 225, 130), Enum.Material.Wood)
	part(map, "SafeLine", Vector3.new(width, 0.2, 2), Vector3.new(0, 0.1, 0), Color3.new(1, 1, 1), Enum.Material.Neon)
	sign(map, "SAFE HOME", Vector3.new(0, 16, -12), Color3.fromRGB(255, 240, 150))
	part(map, "BackWall", Vector3.new(width, 30, 2), Vector3.new(0, 14, -61), wall)

	local spawn = Instance.new("SpawnLocation")
	spawn.Name = "Spawn"
	spawn.Anchored = true
	spawn.Neutral = true
	spawn.Duration = 0
	spawn.Size = Vector3.new(24, 1, 16)
	spawn.Position = Vector3.new(0, 0.5, -40)
	spawn.Color = Color3.fromRGB(90, 200, 250)
	spawn.Parent = map

	for index, zone in config.Zones do
		local z = (index - 0.5) * config.ZoneLength
		part(map, "Floor" .. index, Vector3.new(width, 2, config.ZoneLength), Vector3.new(0, -1, z), zone.Color)
		sign(map, zone.Name, Vector3.new(0, 18, z), zone.Color)
	end
	-- Solid ground under the giant.
	part(map, "GiantFloor", Vector3.new(width, 2, 60), Vector3.new(0, -1, length + 30), Color3.fromRGB(90, 70, 110))
	part(map, "EndWall", Vector3.new(width, 80, 2), Vector3.new(0, 39, length + 61), wall)
	for _, side in { -1, 1 } do
		part(map, "SideWall", Vector3.new(2, 30, length + 122), Vector3.new(side * (width / 2 + 1), 14, length / 2), wall)
	end

	local giant = buildGiant(map, length + 34)
	local treasures = Instance.new("Folder")
	treasures.Name = "Treasures"
	treasures.Parent = map
	return { Map = map, Giant = giant, Treasures = treasures }
end

function World.treasure(config, parent, info, random)
	local x = random:NextNumber(-config.HallWidth / 2 + 6, config.HallWidth / 2 - 6)
	local z = (info.Zone - 1) * config.ZoneLength + random:NextNumber(8, config.ZoneLength - 8)
	local item = part(parent, info.Name, Vector3.new(4, 4, 4), Vector3.new(x, 2.5, z), info.Color, Enum.Material.Neon,
		if info.Zone % 2 == 1 then Enum.PartType.Ball else Enum.PartType.Block)
	item.CanCollide = false
	local prompt = Instance.new("ProximityPrompt")
	prompt.ObjectText = info.Name
	prompt.ActionText = "Grab (" .. info.Value .. " coins)"
	prompt.HoldDuration = 0.3
	prompt.MaxActivationDistance = 9
	prompt.RequiresLineOfSight = false
	prompt.Parent = item
	return item, prompt
end

function World.setEyes(giant, open)
	for _, child in giant:GetChildren() do
		if child.Name == "Eyelid" then
			child.Transparency = if open then 1 else 0
		end
	end
end

return World
