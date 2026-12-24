local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Rules = require(Shared:WaitForChild("Rules"))
local World = require(script.Parent:WaitForChild("World"))
local Profiles = require(script.Parent:WaitForChild("Profiles"))

local function remote(name)
	local event = Instance.new("RemoteEvent")
	event.Name = name
	event.Parent = ReplicatedStorage
	return event
end
local StateEvent = remote("PlayerState") -- server to client: your numbers
local NoticeEvent = remote("Notice") -- server to client: pop-up text
local ActionEvent = remote("Action") -- client to server: buy, rebirth, ready

Lighting.ClockTime = 18.5
Lighting.Ambient = Color3.fromRGB(130, 115, 150)

local world = World.build(Config, workspace)
local random = Random.new()
local bags = {} -- player -> list of treasure infos being carried
local friends = {} -- player -> friends in this server

local function push(player)
	local profile = Profiles.get(player)
	if not profile then
		return
	end
	local found = 0
	for _ in profile.Found do
		found += 1
	end
	local value = 0
	for _, info in bags[player] do
		value += info.Value
	end
	StateEvent:FireClient(player, {
		Coins = profile.Coins,
		Speed = profile.Speed,
		Bag = profile.Bag,
		Rebirths = profile.Rebirths,
		Found = found,
		Carrying = #bags[player],
		CarryValue = value,
		Friends = friends[player] or 0,
	})
	local stats = player:FindFirstChild("leaderstats")
	if stats then
		stats.Coins.Value = profile.Coins
		stats.Rebirths.Value = profile.Rebirths
	end
end

local function rootOf(player)
	local character = player.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if humanoid and humanoid.Health > 0 then
		return character:FindFirstChild("HumanoidRootPart"), humanoid
	end
	return nil
end

local function applySpeed(player)
	local profile = Profiles.get(player)
	local _, humanoid = rootOf(player)
	if profile and humanoid then
		humanoid.WalkSpeed = Rules.walkSpeed(Config, profile)
	end
end

-- Treasure ---------------------------------------------------------------

local function spawnTreasure(info)
	local item, prompt = World.treasure(Config, world.Treasures, info, random)
	prompt.Triggered:Connect(function(player)
		local profile, bag = Profiles.get(player), bags[player]
		if not profile or not bag or not item.Parent or not rootOf(player) then
			return
		end
		if #bag >= Rules.bagSize(profile) then
			NoticeEvent:FireClient(player, "Bag full! Run home!", "warn")
			return
		end
		item:Destroy()
		table.insert(bag, info)
		NoticeEvent:FireClient(player, "Got " .. info.Name .. "! Take it home!", "good")
		push(player)
		task.delay(Config.TreasureRespawn, spawnTreasure, info)
	end)
end
for _, info in Config.Treasures do
	spawnTreasure(info)
	spawnTreasure(info)
end

local function deliver(player)
	local profile, bag = Profiles.get(player), bags[player]
	if not profile or not bag or #bag == 0 then
		return
	end
	local raw = 0
	for _, info in bag do
		raw += info.Value
		if not profile.Found[info.Id] then
			profile.Found[info.Id] = true
			NoticeEvent:FireClient(player, "NEW for your collection: " .. info.Name .. "!", "good")
		end
	end
	local earned = Rules.payout(Config, profile, raw, friends[player] or 0)
	profile.Coins += earned
	bags[player] = {}
	NoticeEvent:FireClient(player, "+" .. earned .. " coins!", "coins")
	push(player)
end

local function bonk(player, root)
	local lost = #bags[player]
	bags[player] = {}
	root.AssemblyLinearVelocity = Vector3.zero
	player.Character:PivotTo(CFrame.new(random:NextNumber(-10, 10), 5, -40))
	NoticeEvent:FireClient(player, if lost > 0 then "BONK! You dropped your loot!" else "BONK! He saw you move!", "bonk")
	push(player)
end

-- Players ----------------------------------------------------------------

local function countFriends()
	for _, player in Players:GetPlayers() do
		local count = 0
		for _, other in Players:GetPlayers() do
			if other ~= player then
				local ok, isFriend = pcall(player.IsFriendsWith, player, other.UserId)
				if ok and isFriend then
					count += 1
				end
			end
		end
		if player.Parent then
			friends[player] = count
			push(player)
		end
	end
end

local function onPlayer(player)
	if bags[player] then
		return
	end
	bags[player] = {}
	local stats = Instance.new("Folder")
	stats.Name = "leaderstats"
	for _, name in { "Coins", "Rebirths" } do
		local value = Instance.new("NumberValue")
		value.Name = name
		value.Parent = stats
	end
	stats.Parent = player

	local function onCharacter(character)
		bags[player] = {}
		character:WaitForChild("Humanoid")
		applySpeed(player)
		push(player)
	end
	player.CharacterAdded:Connect(onCharacter)
	if not Profiles.load(player) then
		return
	end
	if player.Character then
		task.spawn(onCharacter, player.Character)
	end
	push(player)
	countFriends()
end

Players.PlayerAdded:Connect(onPlayer)
for _, player in Players:GetPlayers() do
	task.spawn(onPlayer, player)
end
Players.PlayerRemoving:Connect(function(player)
	Profiles.release(player)
	bags[player] = nil
	friends[player] = nil
	countFriends()
end)

ActionEvent.OnServerEvent:Connect(function(player, action, argument)
	local profile = Profiles.get(player)
	if not profile then
		return
	end
	if action == "Ready" then
		push(player)
	elseif action == "Buy" then
		if Rules.buyUpgrade(Config, profile, argument) then
			applySpeed(player)
			NoticeEvent:FireClient(player, Config.Upgrades[argument].Label .. " upgraded!", "good")
			push(player)
		end
	elseif action == "Rebirth" and Rules.rebirth(Config, profile) then
		applySpeed(player)
		NoticeEvent:FireClient(player, "REBIRTH! You earn more coins forever!", "good")
		push(player)
	end
end)

-- Loops ------------------------------------------------------------------

task.spawn(function()
	while true do
		task.wait(0.2)
		for _, player in Players:GetPlayers() do
			local root = rootOf(player)
			if root and root.Position.Z < -1 then
				deliver(player)
			end
		end
	end
end)

task.spawn(function()
	while true do
		task.wait(90)
		for _, player in Players:GetPlayers() do
			Profiles.save(player)
		end
	end
end)

game:BindToClose(function()
	local waiting = 0
	for _, player in Players:GetPlayers() do
		waiting += 1
		task.spawn(function()
			Profiles.save(player)
			waiting -= 1
		end)
	end
	while waiting > 0 do
		task.wait()
	end
end)

local function setGiant(state)
	ReplicatedStorage:SetAttribute("Giant", state)
	World.setEyes(world.Giant, state == "Awake")
end

local function watch()
	task.wait(Config.FreezeGrace)
	local startedAt = {}
	local finish = os.clock() + Config.AwakeTime
	while os.clock() < finish do
		for _, player in Players:GetPlayers() do
			local root = rootOf(player)
			if root and bags[player] and root.Position.Z > 1 then
				-- Height is ignored so finishing a jump is not punished.
				local spot = Vector3.new(root.Position.X, 0, root.Position.Z)
				if not startedAt[player] then
					startedAt[player] = spot
				elseif (spot - startedAt[player]).Magnitude > Config.FreezeDistance then
					startedAt[player] = nil
					bonk(player, root)
				end
			end
		end
		task.wait(0.1)
	end
end

while true do
	setGiant("Sleeping")
	task.wait(random:NextNumber(Config.SleepMin, Config.SleepMax))
	setGiant("Stirring")
	task.wait(Config.StirTime)
	setGiant("Awake")
	watch()
end
