--!strict
-- Plays every sound. Volumes live in Shared/Sounds.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local SoundService = game:GetService("SoundService")
local TweenService = game:GetService("TweenService")

local MusicBox = require("./MusicBox")
local Sounds = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Sounds"))

local Audio = {}

local function newSound(name: string, parent: Instance): Sound?
	local info = Sounds[name]
	local id = if info.Id ~= "" then "rbxassetid://" .. info.Id else info.Backup
	if not id then
		return nil
	end
	local sound = Instance.new("Sound")
	sound.Name = name
	sound.SoundId = id
	sound.Volume = info.Volume
	sound.Parent = parent
	return sound
end

local players: { [string]: Sound } = {}
for name in Sounds do
	if name ~= "giant_snore" then
		local sound = newSound(name, SoundService)
		if sound then
			players[name] = sound
		end
	end
end

function Audio.play(name: string, speed: number?)
	local sound = players[name]
	if not sound then
		return
	end
	local info = Sounds[name]
	if info.Id ~= "" or not info.Notes then
		sound.PlaybackSpeed = speed or 1
		sound:Play()
		return
	end
	task.spawn(function()
		for _, note in info.Notes :: { number } do
			sound.PlaybackSpeed = note * (speed or 1)
			sound:Play()
			task.wait(0.1)
		end
	end)
end

---------------------------------------------------------------- music
-- The uploaded track if there is one, otherwise the built-in music box.
local music: any = players.music
if not music then
	music = MusicBox.start(Sounds.scoop.Backup :: string, Sounds.music.Volume)
end
local musicOn, tense = true, false

local function setMusicVolume()
	local volume = if not musicOn then 0 elseif tense then Sounds.music.Volume * 0.25 else Sounds.music.Volume
	TweenService:Create(music, TweenInfo.new(0.5), { Volume = volume }):Play()
end

if music:IsA("Sound") then
	music.Looped = true
	music:Play()
end

-- A bit faster during a cookie party.
function Audio.setParty(on: boolean)
	MusicBox.Speed = if on then 1.25 else 1
	if music:IsA("Sound") then
		music.PlaybackSpeed = if on then 1.12 else 1
	end
end

function Audio.toggleMusic(): boolean
	musicOn = not musicOn
	setMusicVolume()
	return musicOn
end

-- Music drops right down while the giant is awake.
function Audio.setTense(value: boolean)
	tense = value
	setMusicVolume()
end

---------------------------------------------------------------- giant snoring, heard from his head
function Audio.startSnoring(head: BasePart)
	local snore = newSound("giant_snore", head)
	if not snore then
		return
	end
	snore.RollOffMode = Enum.RollOffMode.InverseTapered
	snore.RollOffMinDistance = 300
	snore.RollOffMaxDistance = 2400
	task.spawn(function()
		while true do
			if workspace:GetAttribute("GiantMood") == "Asleep" then
				snore:Play()
			else
				snore:Stop()
			end
			task.wait(7)
		end
	end)
end

---------------------------------------------------------------- crunchy footsteps, hops and landings
local STRIDE = 5.5 -- studs between footsteps

local function silence(root: Instance, soundName: string)
	task.spawn(function()
		local sound = root:WaitForChild(soundName, 5)
		if sound and sound:IsA("Sound") then
			sound.Volume = 0
		end
	end)
end

function Audio.followCharacter(character: Model)
	local root = character:WaitForChild("HumanoidRootPart", 10) :: BasePart?
	local humanoid = character:WaitForChild("Humanoid", 10) :: Humanoid?
	if not root or not humanoid then
		return
	end
	if Sounds.jump.Id ~= "" then
		silence(root, "Jumping")
	end
	if Sounds.land.Id ~= "" then
		silence(root, "Landing")
	end
	humanoid.StateChanged:Connect(function(_, new)
		if new == Enum.HumanoidStateType.Jumping then
			Audio.play("jump")
		elseif new == Enum.HumanoidStateType.Landed then
			Audio.play("land")
		end
	end)
	if Sounds.step.Id == "" then
		return
	end
	silence(root, "Running")
	local walked, last = 0, root.Position
	local connection: RBXScriptConnection
	connection = RunService.Heartbeat:Connect(function()
		if not character:IsDescendantOf(workspace) then
			connection:Disconnect()
			return
		end
		local gap = ((root.Position - last) * Vector3.new(1, 0, 1)).Magnitude
		last = root.Position
		if gap > 10 or humanoid.FloorMaterial == Enum.Material.Air then
			return -- teleported or in the air
		end
		walked += gap
		if walked >= STRIDE then
			walked = 0
			Audio.play("step", 0.92 + math.random() * 0.16)
		end
	end)
end

return Audio
