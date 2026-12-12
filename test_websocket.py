import asyncio
import websockets
import json


async def test_chat():
    async with websockets.connect("ws://127.0.0.1:8000/ws/1") as user1:
        async with websockets.connect("ws://127.0.0.1:8000/ws/4") as user4:

            message = {
                "receiver_id": 4,
                "content": "Hello from User 1!"
            }

            await user1.send(json.dumps(message))

            received = await user4.recv()
            print("User 4 received:", received)

            confirmation = await user1.recv()
            print("User 1 confirmation:", confirmation)


asyncio.run(test_chat())