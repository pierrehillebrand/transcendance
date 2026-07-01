import json
import os
from channels.generic.websocket import AsyncWebsocketConsumer


ROOMS = {}

class GameConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        self.room_name = self.scope["url_route"]["kwargs"]["room_name"]
        self.room_group_name = f"game_{self.room_name}"

        # join group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        # init room
        if self.room_name not in ROOMS:
            ROOMS[self.room_name] = {
                "players": set(),
                "moves": {}
            }

        room = ROOMS[self.room_name]
        room["players"].add(self.channel_name)

        # if 2 players → start battle
        if len(room["players"]) == 2:
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "battle_start"
                }
            )

    async def disconnect(self, close_code):
        room = ROOMS.get(self.room_name)
        if room:
            room["players"].discard(self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        room = ROOMS[self.room_name]

        # store move
        if data["type"] == "move":
            room["moves"][self.channel_name] = data["move"]

            await self.send(json.dumps({
                "type": "wait",
            }))

            # if both players moved → resolve turn
            if len(room["moves"]) == 2:
                await self.resolve_turn()

    async def resolve_turn(self):
        room = ROOMS[self.room_name]

        moves = list(room["moves"].values())

        # SIMPLE demo logic (replace with Pokémon logic later)
        result_msg = f"Turn resolved: {moves[0]} vs {moves[1]}"

        room["moves"] = {}

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "turn_result",
                "message": result_msg
            }
        )

    # ===== event handlers (must match "type") =====

    async def battle_start(self, event):
        await self.send(json.dumps({
            "type": "battle_start"
        }))

    async def turn_result(self, event):
        await self.send(json.dumps({
            "type": "turn_result",
            "message": event["message"]
        }))