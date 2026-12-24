--!strict
-- The crumbs lying on the floor. They are shared by everyone and pop back up after a moment.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Shared.Config)

local Crumbs = {}

type Crumb = { part: BasePart, area: number, x: number, z: number, ready: boolean }

local byArea: { { Crumb } } = {}
local rng = Random.new()
local HIDDEN = CFrame.new(0, -200, 0)

local COLORS = {
	{ "E0A458", "C9853A", "F2C27B" },
	{ "6B3A1E", "8A4B24", "D9964A" },
	{ "FF4F9A", "33C3FF", "7ED957" },
	{ "D91E63", "9B2D8F", "F2C27B" },
	{ "FFD93B", "FFB400", "FFF1A8" },
}

local function areaCentre(area: number): number
	return -(area - 1) * Config.AreaSpacing
end

local function freeSpot(area: number, keepOut: { Vector3 }): (number, number)
	local half = Config.AreaSize / 2 - 6
	local x, z = 0, 0
	for _ = 1, 25 do
		x = rng:NextNumber(-half, half)
		z = areaCentre(area) + rng:NextNumber(-half, half)
		local clear = true
		for _, spot in keepOut do
			if (x - spot.X) ^ 2 + (z - spot.Z) ^ 2 < spot.Y ^ 2 then
				clear = false
				break
			end
		end
		if clear then
			break
		end
	end
	return x, z
end

-- Each area has its own kind of crumb. A mesh inside a plain part keeps 1,200 of them cheap on phones.
local function dress(part: Part, area: number, i: number, size: number)
	local mesh = Instance.new("SpecialMesh")
	mesh.MeshType = Enum.MeshType.Sphere
	if area == 3 then -- sprinkles
		mesh.MeshType = Enum.MeshType.Cylinder
		part.Size = Vector3.new(size * 1.7, size * 0.6, size * 0.6)
	elseif area == 4 then -- shiny jam blobs and biscuit bits
		part.Size = Vector3.new(size * 1.1, size * 0.8, size)
		part.Material = if i % 3 == 0 then Enum.Material.Sand else Enum.Material.Glass
	elseif area == 5 then -- gold coins
		mesh.MeshType = Enum.MeshType.Cylinder
		part.Size = Vector3.new(size * 0.35, size * 1.3, size * 1.3)
		part.Material = Enum.Material.Foil
	else -- lumpy cookie crumbs, some still square at the edges
		part.Size = Vector3.new(size * 1.2, size * 0.8, size)
		part.Material = Enum.Material.Sand
		if i % 4 == 0 then
			mesh.MeshType = Enum.MeshType.Brick
		end
	end
	mesh.Parent = part
end

local keepOut: { Vector3 } = {}

local function place(crumb: Crumb)
	crumb.x, crumb.z = freeSpot(crumb.area, keepOut)
	crumb.part.CFrame = CFrame.new(crumb.x, 1.6, crumb.z)
		* CFrame.Angles(rng:NextNumber(0, 6), rng:NextNumber(0, 6), rng:NextNumber(0, 6))
	crumb.ready = true
end

function Crumbs.start(map: Instance)
	for _, value in (map :: any).KeepOut:GetChildren() do
		table.insert(keepOut, value.Value)
	end
	local holder = Instance.new("Folder")
	holder.Name = "Crumbs"
	for area = 1, #Config.Areas do
		byArea[area] = {}
		for i = 1, Config.Crumbs.PerArea do
			local size = rng:NextNumber(2.2, 3.8)
			local part = Instance.new("Part")
			part.Name = "Crumb"
			part.Anchored = true
			part.CanCollide = false
			part.CanTouch = false
			part.CanQuery = false
			part.CastShadow = false
			part.Color = Color3.fromHex(COLORS[area][i % 3 + 1])
			dress(part, area, i, size)
			part.Parent = holder
			local crumb: Crumb = { part = part, area = area, x = 0, z = 0, ready = false }
			place(crumb)
			table.insert(byArea[area], crumb)
		end
	end
	holder.Parent = workspace
end

-- Which area is this position in? nil when off the table.
function Crumbs.areaAt(position: Vector3): number?
	if math.abs(position.X) > Config.AreaSize / 2 + 5 or position.Y < -8 or position.Y > 150 then
		return nil
	end
	local area = math.floor(-position.Z / Config.AreaSpacing + 0.5) + 1
	return if byArea[area] then area else nil
end

-- Hands every ready crumb in reach to `take`; stops as soon as `take` returns false.
function Crumbs.scoop(position: Vector3, area: number, reach: number, take: (Vector3) -> boolean)
	for _, crumb in byArea[area] do
		if crumb.ready and (crumb.x - position.X) ^ 2 + (crumb.z - position.Z) ^ 2 <= reach ^ 2 then
			if not take(crumb.part.CFrame.Position) then
				return
			end
			crumb.ready = false
			crumb.part.CFrame = HIDDEN
			task.delay(Config.Crumbs.RespawnSeconds, place, crumb)
		end
	end
end

return Crumbs
