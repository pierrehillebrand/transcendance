import json
import os
from channels.generic.websocket import AsyncWebsocketConsumer
from game.models import Pokemon, Move
from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import AccessToken
from rest_framework_simplejwt.exceptions import TokenError
from random import choice, randint

ROOMS = {}
User = get_user_model()
temp = Pokemon.objects.prefetch_related("moves")

@database_sync_to_async
def get_user_from_token(token):
    access = AccessToken(token)  # Verifies signature and expiration
    return User.objects.get(id=access["user_id"])

pokemon = [
    {
        "id": p.id,
        "name": p.name,
        "type": p.type,
        "hp": p.hp,
        "max_hp": p.max_hp,
        "attack": p.attack,
        "defense": p.defense,
        "speed": p.speed,
        "special": p.special,
        "moves": list(p.moves.values(
                "name",
                "type",
                "power",
                "accuracy",
                "pp",
                "max_pp",
                "category",
                "effect",
                "flavor_text",
            )),
    }
    for p in temp
]
class GameConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        query = parse_qs(self.scope["query_string"].decode())
        token = query.get("token", [None])[0]

        if token is None:
            await self.close()
            return
        try:
            self.user = await get_user_from_token(token)
        except (TokenError, User.DoesNotExist):
            await self.close()
            return

        self.room_name = self.scope["url_route"]["kwargs"]["room_name"]
        self.room_group_name = f"game_{self.room_name}"
        self.username = self.user.username
        # join group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        # init room
        if self.room_name not in ROOMS:
            ROOMS[self.room_name] = {
                "players": {},
                "teams": {},
                "moves": {}
            }

        room = ROOMS[self.room_name]

        if (self.username in room["players"]):
            await self.send(json.dumps({
                "type": "error",
                "message": "Already connected."
            }))
            await self.close()
            return
        
        room["players"][self.username] = self.channel_name

        if len(room["players"]) == 2:
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "choosing_pokemon"
                }
            )

    async def disconnect(self, code):
        room = ROOMS.get(self.room_name)
        if room:
            room["players"].pop(self.username, None)
            room["teams"].pop(self.username, None)
            room["moves"].pop(self.username, None)
            if not room["players"]:
                del ROOMS[self.room_name]

    async def receive(self, text_data):
        data = json.loads(text_data)
        room = ROOMS[self.room_name]
        username = self.username

        if (data["type"] == "pokemon"):
            room["teams"][username] = {
                "team": data["team"],
                "current": data["current"]
            }
            if (len(room["teams"]) == 2):
                await self.send_start()

        elif data["type"] == "move":
            room["moves"][username] = data["move"]
            if len(room["moves"]) == 2:
                await self.resolve_turn()

        elif data["type"] == "changing":
            room["teams"][username] = {
                "team": data["team"],
                "current": data["current"]
            }
            room["moves"][username] = {"name": "change"}
            if (len(room["moves"]) == 2):
                await self.resolve_turn()

        elif data["type"] == "death":
            room["teams"][username] = {
                "team": data["team"],
                "current": data["current"]
            }
            await self.send_switch(username)


    async def send_switch(self, username):
        room = ROOMS[self.room_name]
        usernames = list(room["players"].keys())
        p1, p2 = usernames[0], usernames[1]
        p1_team = room["teams"][p1]
        p2_team = room["teams"][p2]

        p1_current = p1_team["team"][p1_team["current"]]
        p2_current = p2_team["team"][p2_team["current"]]
        if username == p1:
            msg_1, msg_2 = f"go {p1_current["name"]}!", f"{username} sent {p1_current["name"]}"
        else:
            msg_2, msg_1 = f"go {p2_current["name"]}!", f"{username} sent {p2_current["name"]}"
        
        room["moves"] = {}
        await self.channel_layer.send(
            room["players"][p1],
            {
                "type": "turn_result",
                "state": {
                    "your_team": p1_team["team"],
                    "current_pokemon": p1_current,
                    "enemy": {
                        "name": p2_current["name"],
                        "hp": p2_current["hp"],
                        "max_hp": p2_current["max_hp"]
                    }
                },
                "message": msg_1
            }
        )

        await self.channel_layer.send(
            room["players"][p2],
            {
                "type": "turn_result",
                "state": {
                    "your_team": p2_team["team"],
                    "current_pokemon": p2_current,
                    "enemy": {
                        "name": p1_current["name"],
                        "hp": p1_current["hp"],
                        "max_hp": p1_current["max_hp"]
                    }
                },
                "message": msg_2
            }
        )


    def calculate_damage(self, attacking, move, defending, user):
        if ('category' in move):
            if (attacking["hp"] != 0):
                if (move["accuracy"] and randint(1, 100) <= move["accuracy"]):
                    if (move["category"] == "physical"):
                        defending["hp"] = max(0, defending["hp"] - move["power"] * attacking["attack"] / defending["defense"])
                    elif (move["category"] == "special"):
                        defending["hp"] = max(0, defending["hp"] - move["power"] * attacking["special"] / defending["special"])
                    return (f"{attacking["name"]} used {move["name"]}", f"enemy {attacking["name"]} used {move["name"]}")
                else:
                    return (f"{attacking["name"]} used {move["name"]} and missed", f"enemy {attacking["name"]} used {move["name"]} and missed")
            else:
                return (f"{attacking["name"]} fainted", f"enemy {attacking["name"]} fainted")
        return (f"go {attacking["name"]}", f"{user} sent out {attacking["name"]}")


    async def resolve_turn(self):
        room = ROOMS[self.room_name]
        usernames = list(room["players"].keys())
        p1, p2 = usernames[0], usernames[1]

        m1, m2 = room["moves"][p1], room["moves"][p2]

        p1_team = room["teams"][p1]
        p2_team = room["teams"][p2]

        p1_current = p1_team["team"][p1_team["current"]]
        p2_current = p2_team["team"][p2_team["current"]]

        if (p1_current["speed"] > p2_current["speed"] or "category" not in m1):
            order = True
        elif (p1_current["speed"] < p2_current["speed"] or "category" not in m2):
            order = False
        else:
            order = choice([True, False])
        
    
        if (order):
            result_msg_1 , result_msg_2 = self.calculate_damage(p1_current, m1, p2_current, p1)
            msg_2 , msg_1 = self.calculate_damage(p2_current, m2, p1_current, p2)
            result_msg_2 += "\n" + msg_2
            result_msg_1 += "\n" + msg_1
        else:
            result_msg_2 , result_msg_1 = self.calculate_damage(p2_current, m2, p1_current, p2)
            msg_1 , msg_2 = self.calculate_damage(p1_current, m1, p2_current, p1)
            result_msg_2 += "\n" + msg_2
            result_msg_1 += "\n" + msg_1

        for move in p1_current["moves"]:
            if move["name"] == m1["name"]:
                move["pp"] = max(0, move["pp"] - 1)
        
        for move in p2_current["moves"]:
            if move["name"] == m2["name"]:
                move["pp"] = max(0, move["pp"] - 1)

        if (await self.check_end(p1_team, p2_team)):
            return

        await self.send_result_turn(result_msg_1, result_msg_2)


    async def check_end(self, p1_team, p2_team):
        is_dead_1 = 0
        room = ROOMS[self.room_name]
        usernames = list(room["players"].keys())
        p1, p2 = usernames[0], usernames[1]
        message = [f"{p1} won", f"{p2} won", "draw"]
        for pokemon in p1_team["team"]:
            if (pokemon["hp"] == 0):
                is_dead_1 += 1
            else:
                break
        is_dead_2 = 0
        for pokemon in p2_team["team"]:
            if (pokemon["hp"] == 0):
                is_dead_2 += 1
            else:
                break

        if (is_dead_1 == 6 or is_dead_2 == 6):
            await self.channel_layer.send(
                room["players"][p1],
                {
                    "type": "battle_end",
                    "message": message[is_dead_1 == 6 + is_dead_2 == 6 * 2 - 1]
                })
            await self.channel_layer.send(
                room["players"][p2],
                {
                    "type": "battle_end",
                    "message": message[is_dead_1 == 6 + is_dead_2 == 6 * 2 - 1]
                })
            return 1
        return 0



    async def send_result_turn(self, result_msg_1, result_msg_2):
        room = ROOMS[self.room_name]
        usernames = list(room["players"].keys())
        p1, p2 = usernames[0], usernames[1]
        p1_team = room["teams"][p1]
        p2_team = room["teams"][p2]

        p1_current = p1_team["team"][p1_team["current"]]
        p2_current = p2_team["team"][p2_team["current"]]

        room["moves"] = {}
        if (p1_current["hp"] == 0):
            await self.channel_layer.send(
                room["players"][p1],
                {
                    "type": "send_pokemon",
                    "state": {
                        "your_team": p1_team["team"],
                        "current_pokemon": p1_current,
                        "enemy": {
                            "name": p2_current["name"],
                            "hp": p2_current["hp"],
                            "max_hp": p2_current["max_hp"]
                        }
                    },
                    "message": result_msg_1
                }
            )

            await self.channel_layer.send(
                room["players"][p2],
                {
                    "type": "wait",
                    "state": {
                        "your_team": p2_team["team"],
                        "current_pokemon": p2_current,
                        "enemy": {
                            "name": p1_current["name"],
                            "hp": p1_current["hp"],
                            "max_hp": p1_current["max_hp"]
                        }
                    },
                    "message": result_msg_2
                }
            )
        elif (p2_current["hp"] == 0):
            await self.channel_layer.send(
                room["players"][p1],
                {
                    "type": "wait",
                    "state": {
                        "your_team": p1_team["team"],
                        "current_pokemon": p1_current,
                        "enemy": {
                            "name": p2_current["name"],
                            "hp": p2_current["hp"],
                            "max_hp": p2_current["max_hp"]
                        }
                    },
                    "message": result_msg_1
                }
            )

            await self.channel_layer.send(
                room["players"][p2],
                {
                    "type": "send_pokemon",
                    "state": {
                        "your_team": p2_team["team"],
                        "current_pokemon": p2_current,
                        "enemy": {
                            "name": p1_current["name"],
                            "hp": p1_current["hp"],
                            "max_hp": p1_current["max_hp"]
                        }
                    },
                    "message": result_msg_2
                }
            )
        else:
            await self.channel_layer.send(
                room["players"][p1],
                {
                    "type": "turn_result",
                    "state": {
                        "your_team": p1_team["team"],
                        "current_pokemon": p1_current,
                        "enemy": {
                            "name": p2_current["name"],
                            "hp": p2_current["hp"],
                            "max_hp": p2_current["max_hp"]
                        }
                    },
                    "message": result_msg_1
                }
            )

            await self.channel_layer.send(
                room["players"][p2],
                {
                    "type": "turn_result",
                    "state": {
                        "your_team": p2_team["team"],
                        "current_pokemon": p2_current,
                        "enemy": {
                            "name": p1_current["name"],
                            "hp": p1_current["hp"],
                            "max_hp": p1_current["max_hp"]
                        }
                    },
                    "message": result_msg_2
                }
            )

    async def send_start(self):
        room = ROOMS[self.room_name]

        usernames = list(room["players"].keys())

        p1, p2 = usernames[0], usernames[1]

        p1_team = room["teams"][p1]
        p2_team = room["teams"][p2]

        p1_current = p1_team["team"][p1_team["current"]]
        p2_current = p2_team["team"][p2_team["current"]]

        result_msg_1, result_msg_2 = f"go {p1_current["name"]}!", f"{p1} sent {p1_current["name"]}"
        msg_1, msg_2 = result_msg_1 + f"  {p2} sent {p2_current["name"]}", result_msg_2 + f"  go {p2_current["name"]}!"
        await self.channel_layer.send(
            room["players"][p1],
            {
                "type": "game_state",
                "state": {
                    "your_team": p1_team["team"],
                    "current_pokemon": p1_current,
                    "enemy": {
                        "name": p2_current["name"],
                        "hp": p2_current["hp"],
                        "max_hp": p2_current["max_hp"]
                    }
                },
                "message": msg_1
            }
        )

        await self.channel_layer.send(
            room["players"][p2],
            {
                "type": "game_state",
                "state": {
                    "your_team": p2_team["team"],
                    "current_pokemon": p2_current,
                    "enemy": {
                        "name": p1_current["name"],
                        "hp": p1_current["hp"],
                        "max_hp": p1_current["max_hp"]
                    }
                },
                "message": msg_2
            }
        )

    async def battle_start(self, event):
        await self.send(json.dumps({
            "type": "battle_start"
        }))

    async def turn_result(self, event):
        await self.send(json.dumps({
            "type": "turn_result",
            "message": event["message"],
            "state": event["state"]
        }))

    async def choosing_pokemon(self, event):
        await self.send(json.dumps({
            "type": "choosing_pokemon",
            "pokemon": pokemon
        }))

    async def send_pokemon(self, event):
        await self.send(json.dumps({
            "type": "send_pokemon",
            "message": event["message"],
            "state": event["state"]
        }))
    
    async def wait(self, event):
        await self.send(json.dumps({
            "type": "wait",
            "message": event["message"],
            "state": event["state"]
        }))

    async def game_state(self, event):
        await self.send(text_data=json.dumps({
            "type": "game_state",
            "state": event["state"],
            "message": event["message"]
        }))
    
    async def battle_end(self, event):
        await self.send(text_data=json.dumps({
            "type": "battle_end",
            "message": event["message"]
        }))