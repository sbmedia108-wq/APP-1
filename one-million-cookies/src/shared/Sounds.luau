--!strict
-- Upload each file in the audio folder to Roblox, then paste its number into Id, e.g. Id = "1234567890".
-- Until then: Backup is a sound that ships with Roblox, played at each speed in Notes. No backup = silent.

export type Sound = { Id: string, Volume: number, Backup: string?, Notes: { number }? }

local PING = "rbxasset://sounds/electronicpingshort.wav"

local Sounds: { [string]: Sound } = {
	music = { Id = "", Volume = 0.22 },
	scoop = { Id = "", Volume = 0.35, Backup = PING, Notes = { 1 } },
	step = { Id = "", Volume = 0.16 }, -- without an Id, Roblox's normal footsteps play
	jump = { Id = "", Volume = 0.22 },
	land = { Id = "", Volume = 0.22 },
	click = { Id = "", Volume = 0.3, Backup = PING, Notes = { 1.5 } },
	full = { Id = "", Volume = 0.4, Backup = PING, Notes = { 1, 0.75 } },
	sell = { Id = "", Volume = 0.45, Backup = PING, Notes = { 1.5, 1.7, 2 } },
	buy = { Id = "", Volume = 0.45, Backup = PING, Notes = { 1, 1.26, 1.5, 2 } },
	unlock = { Id = "", Volume = 0.5, Backup = PING, Notes = { 0.75, 1, 1.26, 1.5, 1.26, 2 } },
	rebirth = { Id = "", Volume = 0.5, Backup = PING, Notes = { 0.5, 0.63, 0.75, 1, 1.26, 1.5, 2 } },
	freeze = { Id = "", Volume = 0.45, Backup = PING, Notes = { 0.6, 0.5 } },
	checkpoint = { Id = "", Volume = 0.4, Backup = PING, Notes = { 1.26, 1.9 } },
	bounce = { Id = "", Volume = 0.35, Backup = PING, Notes = { 0.7 } },
	oops = { Id = "", Volume = 0.35, Backup = PING, Notes = { 0.8, 0.6 } },
	giant_snore = { Id = "", Volume = 0.35 },
	giant_stir = { Id = "", Volume = 0.45, Backup = PING, Notes = { 0.4, 0.45 } },
	giant_sneeze = { Id = "", Volume = 0.5, Backup = PING, Notes = { 0.6, 0.45, 0.35 } },
}

return Sounds
