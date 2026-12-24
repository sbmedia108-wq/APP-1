--!strict
-- Pay-once Robux passes. Roblox itself remembers who owns what, so we always ask Roblox.
local MarketplaceService = game:GetService("MarketplaceService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Config = require(ReplicatedStorage.Shared.Config)

local Passes = {}

function Passes.owned(player: Player): { [string]: boolean }
	local perks = {}
	for _, pass in Config.Passes do
		if pass.Id ~= 0 then
			for attempt = 1, 3 do
				local ok, owns = pcall(function()
					return MarketplaceService:UserOwnsGamePassAsync(player.UserId, pass.Id)
				end)
				if ok then
					perks[pass.Key] = owns
					break
				end
				task.wait(attempt)
			end
		end
	end
	return perks
end

-- grant(player, pass) is called once a purchase really went through.
function Passes.start(remote: any, grant: (Player, any) -> (), toast: (Player, string, string, string?) -> ())
	remote.OnServerEvent:Connect(function(player: Player, key: any)
		for _, pass in Config.Passes do
			if pass.Key == key then
				if pass.Id ~= 0 then
					MarketplaceService:PromptGamePassPurchase(player, pass.Id)
				elseif RunService:IsStudio() then
					toast(player, "Studio test: no Robux spent", "good")
					grant(player, pass)
				else
					toast(player, "Not on sale yet!", "bad", "full")
				end
				return
			end
		end
	end)
	MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(player: Player, id: number, bought: boolean)
		if not bought then
			return
		end
		for _, pass in Config.Passes do
			if pass.Id == id and id ~= 0 then
				grant(player, pass)
			end
		end
	end)
end

return Passes
