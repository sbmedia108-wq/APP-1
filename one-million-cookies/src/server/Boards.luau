--!strict
-- Worldwide top tens: most crumbs cleared, most rebirths, fastest obby.
local DataStoreService = game:GetService("DataStoreService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Shared.Config)

local Boards = {}

type Row = { Name: string, Value: number }
local KINDS = {
	{ Key = "Total", Field = "Total", Ascending = false },
	{ Key = "Rebirths", Field = "Rebirths", Ascending = false },
	{ Key = "Obby", Field = "ObbyBest", Ascending = true },
}
local stores: { [string]: any } = {}
local names: { [number]: string } = {}
local latest: { [string]: { Row } } = {}

local function commas(value: number): string
	local text, swaps = tostring(math.floor(value)), 0
	repeat
		text, swaps = string.gsub(text, "^(%d+)(%d%d%d)", "%1,%2")
	until swaps == 0
	return text
end

function Boards.format(key: string, value: number): string
	if key == "Obby" then
		return string.format("%d:%02d", value // 60, value % 60)
	end
	return commas(value)
end

local function nameOf(userId: number): string
	if not names[userId] then
		local ok, name = pcall(function()
			return Players:GetNameFromUserIdAsync(userId)
		end)
		if not ok then
			return "Player"
		end
		names[userId] = name
	end
	return names[userId]
end

function Boards.submit(player: Player, profile: any)
	for _, kind in KINDS do
		local value = profile[kind.Field]
		if stores[kind.Key] and value > 0 and player.UserId > 0 then
			local ok, err = pcall(function()
				stores[kind.Key]:SetAsync(tostring(player.UserId), value)
			end)
			if not ok then
				warn("[Cookies] Leaderboard not updated: " .. tostring(err))
			end
		end
	end
end

local function read(kind: any): { Row }?
	local ok, rows = pcall(function()
		local list = {}
		for _, entry in stores[kind.Key]:GetSortedAsync(kind.Ascending, 10):GetCurrentPage() do
			table.insert(list, { Name = nameOf(tonumber(entry.key) or 0), Value = entry.value })
		end
		return list
	end)
	return if ok then rows else nil
end

local function draw(folder: any, key: string, rows: { Row })
	local gui = folder[key].Gui
	for i = 1, 10 do
		local row = rows[i]
		gui["Row" .. i].Text = if row
			then i .. ".  " .. row.Name .. "   " .. Boards.format(key, row.Value)
			elseif i == 1 then "Be the first!"
			else ""
	end
end

function Boards.refresh(folder: Instance, remote: any)
	for _, kind in KINDS do
		if stores[kind.Key] then
			local rows = read(kind)
			if rows then
				latest[kind.Key] = rows
				draw(folder, kind.Key, rows)
			end
		end
	end
	remote:FireAllClients(latest)
end

function Boards.sendTo(player: Player, remote: any)
	remote:FireClient(player, latest)
end

function Boards.start(folder: Instance, remote: any)
	for _, kind in KINDS do
		pcall(function()
			stores[kind.Key] = DataStoreService:GetOrderedDataStore("CookiesTop_" .. kind.Key .. "_v1")
		end)
	end
	task.spawn(function()
		while true do
			Boards.refresh(folder, remote)
			task.wait(Config.BoardRefreshSeconds)
		end
	end)
end

return Boards
