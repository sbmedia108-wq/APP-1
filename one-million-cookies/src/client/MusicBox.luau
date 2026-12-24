--!strict
-- A gentle music-box tune played note by note with a sound that ships with Roblox,
-- so there is background music even before the full track in the audio folder is uploaded.
local SoundService = game:GetService("SoundService")

local MusicBox = {}

local EIGHTH = 60 / 108 / 2
local BASE = 76 -- the note that plays at normal speed

-- bass, then the three chord notes
local C, Am, F, G = { 48, 60, 64, 67 }, { 45, 60, 64, 69 }, { 41, 60, 65, 69 }, { 43, 59, 62, 67 }
local Em, Dm = { 40, 59, 64, 67 }, { 50, 62, 65, 69 }
local CHORDS = {
	C, Am, F, G, C, Am, F, G,
	F, G, Em, Am, Dm, G, C, G,
}
-- one number per eighth note, 0 = rest
local TUNE = {
	{ 76, 0, 79, 76, 0, 74, 72, 0 }, { 69, 0, 72, 0, 76, 0, 74, 0 }, { 72, 74, 77, 0, 76, 0, 72, 0 }, { 74, 0, 0, 71, 74, 0, 0, 0 },
	{ 76, 0, 79, 84, 0, 79, 76, 0 }, { 72, 0, 76, 0, 81, 0, 79, 0 }, { 77, 76, 74, 0, 72, 0, 74, 0 }, { 71, 0, 74, 0, 79, 0, 0, 0 },
	{ 81, 0, 0, 77, 81, 0, 0, 0 }, { 83, 0, 0, 79, 83, 0, 0, 0 }, { 79, 0, 76, 0, 79, 0, 83, 0 }, { 84, 0, 0, 0, 81, 0, 0, 0 },
	{ 77, 0, 81, 0, 86, 0, 84, 0 }, { 83, 0, 79, 0, 74, 0, 0, 0 }, { 76, 79, 84, 0, 0, 79, 0, 0 }, { 74, 0, 79, 0, 71, 0, 0, 0 },
}
local ROLL = { 2, 0, 4, 3, 2, 0, 3, 4 }

local group: SoundGroup
local pool: { Sound } = {}
local nextSound = 0
MusicBox.Speed = 1

local function note(pitch: number, volume: number)
	nextSound = nextSound % #pool + 1
	local sound = pool[nextSound]
	sound.PlaybackSpeed = 2 ^ ((pitch - BASE) / 12)
	sound.Volume = volume
	sound:Play()
end

function MusicBox.start(soundId: string, volume: number): SoundGroup
	group = Instance.new("SoundGroup")
	group.Name = "MusicBox"
	group.Volume = volume
	local soften = Instance.new("EqualizerSoundEffect") -- takes the edge off, so it sits behind the game
	soften.HighGain = -22
	soften.MidGain = -4
	soften.LowGain = 3
	soften.Parent = group
	local room = Instance.new("ReverbSoundEffect")
	room.DecayTime = 1.6
	room.WetLevel = -9
	room.DryLevel = 0
	room.Parent = group
	group.Parent = SoundService
	for _ = 1, 14 do
		local sound = Instance.new("Sound")
		sound.Name = "Note"
		sound.SoundId = soundId
		sound.SoundGroup = group
		sound.Parent = group
		table.insert(pool, sound)
	end
	task.spawn(function()
		local at = os.clock()
		while true do
			for bar, chord in CHORDS do
				for beat = 1, 8 do
					local tune = TUNE[bar][beat]
					if tune > 0 then
						note(tune, 0.55)
					end
					if ROLL[beat] > 0 then
						note(chord[ROLL[beat]], 0.2)
					end
					if beat == 1 or beat == 5 then
						note(chord[1] + 12, 0.42)
					end
					at = math.max(at + EIGHTH / MusicBox.Speed, os.clock() - 0.1) -- keep time, but never rush to catch up
					task.wait(at - os.clock())
				end
			end
		end
	end)
	return group
end

return MusicBox
