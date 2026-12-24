--!strict
-- Runs the game. The server decides everything; players' devices only show it.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage.Shared.Config)
local Rules = require(ReplicatedStorage.Shared.Rules)
local Crumbs = require(script.Crumbs)
local Giant = require(script.Giant)
local HeldTool = require(script.HeldTool)
local Obby = require(script.Obby)
local Saves = require(script.Saves)

local remotes = ReplicatedStorage.Remotes
local map = workspace:WaitForChild("Map")

type Session = {
	profile: Rules.Profile,
	dirty: boolean, -- something changed that the screen needs to show
	fullWarned: boolean,
	lastBuy: number,
	lastTravel: number,
	inObby: boolean,
	lastStage: number, -- when the last checkpoint was reached
	coins: IntValue,
	rebirths: IntValue,
}
local sessions: { [Player]: Session } = {}

local function toast(player: Player, text: string, kind: string, sound: string?)
	remotes.Toast:FireClient(player, text, kind, sound)
end

local function rootOf(player: Player): BasePart?
	local character = player.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if not character or not humanoid or humanoid.Health <= 0 then
		return nil
	end
	return character:FindFirstChild("HumanoidRootPart") :: BasePart?
end

local function moveTo(player: Player, place: CFrame)
	local root = rootOf(player)
	if root and player.Character then
		root.AssemblyLinearVelocity = Vector3.zero
		player.Character:PivotTo(place)
	end
end

local function sendHome(player: Player)
	moveTo(player, (map :: any).Spawn.CFrame + Vector3.new(0, 4, 0))
end

local function toCheckpoint(player: Player, session: Session)
	moveTo(player, Obby.standingOn(session.profile.ObbyStage))
end

local function setClimbing(player: Player, session: Session, climbing: boolean)
	session.inObby = climbing
	session.dirty = true
	if climbing then
		toCheckpoint(player, session)
	else
		sendHome(player)
	end
end

---------------------------------------------------------------- joining and leaving
local function onCharacter(player: Player, character: Model)
	character:WaitForChild("HumanoidRootPart", 10)
	local hand = character:WaitForChild("RightHand", 3) or character:FindFirstChild("Right Arm")
	local session = sessions[player]
	if hand and session then
		HeldTool.give(character, session.profile.Tool)
	end
	-- Never rely on where Roblox (or Studio's "Play Here") drops you: put players on the table ourselves.
	local giveUp = os.clock() + 5
	while not character:IsDescendantOf(workspace) and os.clock() < giveUp do
		task.wait()
	end
	task.wait(0.1)
	if session and player.Character == character then
		if session.inObby then
			toCheckpoint(player, session)
		else
			sendHome(player)
		end
	end
end

local function onJoin(player: Player)
	if sessions[player] then
		return
	end
	player.RespawnLocation = (map :: any).Spawn
	local profile, loaded = Saves.load(player)
	if not player.Parent then
		Saves.forget(player)
		return
	end

	local stats = Instance.new("Folder")
	stats.Name = "leaderstats"
	local coins = Instance.new("IntValue")
	coins.Name = "Coins"
	coins.Parent = stats
	local rebirths = Instance.new("IntValue")
	rebirths.Name = "Rebirths"
	rebirths.Parent = stats
	stats.Parent = player

	sessions[player] = {
		profile = profile,
		dirty = true,
		fullWarned = false,
		lastBuy = 0,
		lastTravel = 0,
		inObby = false,
		lastStage = 0,
		coins = coins,
		rebirths = rebirths,
	}
	player.CharacterAdded:Connect(function(character)
		onCharacter(player, character)
	end)
	if player.Character then
		task.spawn(onCharacter, player, player.Character)
	end
	if loaded then
		toast(player, "Run through the crumbs to scoop them up!", "good")
	else
		toast(player, "Saving is off right now, so this is a practice go!", "bad")
	end
end

local function onLeave(player: Player)
	local session = sessions[player]
	sessions[player] = nil
	if session then
		Saves.save(player, session.profile)
	end
	Saves.forget(player)
end

---------------------------------------------------------------- collecting and selling
local function onPad(position: Vector3, pad: BasePart): boolean
	local gap = (position - pad.Position) * Vector3.new(1, 0, 1)
	return gap.Magnitude <= pad.Size.Z / 2 + 1
end

local function sell(player: Player, session: Session)
	local before = session.profile.Remaining
	local wasOpen = {}
	for area = 1, #Config.Areas do
		wasOpen[area] = Rules.isUnlocked(session.profile, area)
	end
	local sold = Rules.sell(session.profile)
	if sold == 0 then
		return
	end
	session.dirty = true
	session.fullWarned = false
	toast(player, "+" .. sold .. " coins!", "coins", "sell")
	for area, info in Config.Areas do
		if not wasOpen[area] and Rules.isUnlocked(session.profile, area) then
			toast(player, "NEW AREA: " .. info.Name .. "!", "big", "unlock")
		end
	end
	if before > 0 and session.profile.Remaining == 0 then
		toast(player, "YOU CLEARED A MILLION CRUMBS! Time to rebirth!", "big", "unlock")
	end
end

local function climb(player: Player, session: Session, position: Vector3)
	local profile = session.profile
	if Obby.hasFallen(position, profile.ObbyStage) then
		toCheckpoint(player, session)
		return
	end
	local nextStage = profile.ObbyStage + 1
	if not Obby.isOn(position, nextStage) or os.clock() - session.lastStage < Config.Obby.MinStageSeconds then
		return
	end
	session.lastStage = os.clock()
	session.dirty = true
	local firstWin = profile.ObbyWins == 0
	local coins, finished = Rules.reachStage(profile, nextStage)
	if finished then
		toast(player, "YOU REACHED THE TOP! +" .. coins .. " coins!", "big", "rebirth")
		if firstWin then
			toast(player, "GOLDEN COOKIE! +25% crumbs forever!", "big")
		end
		task.delay(6, function()
			if sessions[player] == session and session.inObby and profile.ObbyStage == 0 then
				setClimbing(player, session, false)
			end
		end)
	elseif coins > 0 then
		toast(player, "Checkpoint " .. nextStage .. "! +" .. coins .. " coins", "good", "checkpoint")
	else
		toast(player, "Checkpoint " .. nextStage .. "!", "good", "checkpoint")
	end
end

local function update(player: Player, session: Session)
	local root = rootOf(player)
	if not root then
		return
	end
	if session.inObby then
		-- while celebrating at the top, don't treat the trophy pad as a fall
		if os.clock() - session.lastStage > 7 or session.profile.ObbyStage > 0 then
			climb(player, session, root.Position)
		end
		return
	end
	local area = Crumbs.areaAt(root.Position)
	if not area then
		sendHome(player) -- fell off or got lost
		return
	end
	if onPad(root.Position, (map :: any).ObbyPortal) then
		setClimbing(player, session, true)
		toast(player, "Climb the giant cake! You keep your checkpoints.", "good", "checkpoint")
		return
	end
	local profile = session.profile
	if not Rules.isUnlocked(profile, area) then
		-- gates only open on a player's own screen, so the server checks too
		sendHome(player)
		return
	end
	if profile.Bag > 0 and onPad(root.Position, (map :: any).Jars["Jar" .. area]) then
		sell(player, session)
	end
	Crumbs.scoop(root.Position, area, Config.Tools[profile.Tool].Reach, function(position)
		local gained = Rules.collect(profile, area)
		if gained == 0 then
			if not session.fullWarned then
				session.fullWarned = true
				toast(player, "Bag full! Follow the green trail to the jar!", "bad", "full")
			end
			return false
		end
		session.dirty = true
		remotes.Collected:FireClient(player, position, gained)
		return true
	end)
end

---------------------------------------------------------------- buttons
remotes.Buy.OnServerEvent:Connect(function(player: Player, kind: any)
	local session = sessions[player]
	if not session or os.clock() - session.lastBuy < 0.2 then
		return
	end
	session.lastBuy = os.clock()
	local ok, message = Rules.buy(session.profile, kind)
	if not ok then
		toast(player, message, "bad", "full")
		return
	end
	session.dirty = true
	session.fullWarned = false
	toast(player, "You got the " .. message .. "!", "big", "buy")
	if kind == "Tool" and player.Character then
		HeldTool.give(player.Character, session.profile.Tool)
	end
end)

remotes.Rebirth.OnServerEvent:Connect(function(player: Player)
	local session = sessions[player]
	if not session or not Rules.rebirth(session.profile) then
		return
	end
	session.dirty = true
	session.fullWarned = false
	setClimbing(player, session, false)
	if player.Character then
		HeldTool.give(player.Character, 1)
	end
	toast(player, "REBIRTH! Everything you scoop is now x" .. Rules.multiplier(session.profile) .. "!", "big", "rebirth")
	Saves.save(player, session.profile)
end)

remotes.Travel.OnServerEvent:Connect(function(player: Player, place: any)
	local session = sessions[player]
	if not session or os.clock() - session.lastTravel < 1 then
		return
	end
	session.lastTravel = os.clock()
	if workspace:GetAttribute("GiantMood") ~= "Asleep" then
		toast(player, "Wait until the giant is asleep!", "bad", "full")
	elseif place == "Obby" then
		if not session.inObby then
			setClimbing(player, session, true)
		end
	elseif place == "Table" then
		setClimbing(player, session, false)
	elseif type(place) == "number" and Config.Areas[place] then
		if not Rules.isUnlocked(session.profile, place) then
			toast(player, "That area is still locked!", "bad", "full")
			return
		end
		setClimbing(player, session, false)
		if place > 1 then
			local z = -(place - 1) * Config.AreaSpacing + Config.AreaSize * 0.4
			moveTo(player, CFrame.new(0, 5, z))
		end
	end
end)

remotes.ObbyOops.OnServerEvent:Connect(function(player: Player)
	local session = sessions[player]
	if session and session.inObby then
		toCheckpoint(player, session)
	end
end)

---------------------------------------------------------------- start
Crumbs.start(map)
Obby.start(workspace:WaitForChild("Obby"))

Giant.start((map :: any).Giant, function()
	local roots = {}
	for player, session in sessions do
		local root = if session.inObby then nil else rootOf(player) -- climbers are safe from him
		if root then
			roots[player] = root
		end
	end
	return roots
end, function(player)
	local session = sessions[player]
	if not session then
		return
	end
	local lost = Rules.loseBag(session.profile)
	session.fullWarned = false
	session.dirty = true
	if lost > 0 then
		toast(player, "ACHOO! The giant blew away " .. lost .. " crumbs!", "bad", "giant_sneeze")
	else
		toast(player, "He saw you! Lucky your bag was empty!", "bad", "giant_sneeze")
	end
end)

Players.PlayerAdded:Connect(onJoin)
Players.PlayerRemoving:Connect(onLeave)
for _, player in Players:GetPlayers() do
	task.spawn(onJoin, player)
end

task.spawn(function()
	while true do
		task.wait(Config.AutosaveSeconds)
		for player, session in table.clone(sessions) do
			if sessions[player] then
				Saves.save(player, session.profile)
			end
		end
	end
end)

game:BindToClose(function()
	local waiting = 0
	for player, session in table.clone(sessions) do
		waiting += 1
		task.spawn(function()
			Saves.save(player, session.profile)
			waiting -= 1
		end)
	end
	local giveUp = os.clock() + 25
	while waiting > 0 and os.clock() < giveUp do
		task.wait(0.1)
	end
end)

while true do
	task.wait(Config.Crumbs.CollectInterval)
	for player, session in table.clone(sessions) do
		update(player, session)
		if session.dirty then
			session.dirty = false
			session.coins.Value = session.profile.Coins
			session.rebirths.Value = session.profile.Rebirths
			local view: any = table.clone(session.profile)
			view.InObby = session.inObby
			remotes.State:FireClient(player, view)
		end
	end
end
