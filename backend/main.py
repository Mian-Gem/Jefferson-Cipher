
import random
import string

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Jefferson Wheel Cipher API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALPHABET = string.ascii_uppercase


def generate_wheels(count):
    wheels = []

    for number in range(count):
        rng = random.Random(2026 + number)
        letters = list(ALPHABET)
        rng.shuffle(letters)
        wheels.append("".join(letters))

    return wheels


class CipherRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)
    wheel_count: int = Field(default=26, ge=10, le=36)
    offset: int = Field(default=3, ge=1, le=25)


def run_cipher(text, wheel_count, offset, decrypt=False):
    wheels = generate_wheels(wheel_count)
    result = []
    steps = []
    letter_position = 0

    for character in text:
        if character.upper() not in ALPHABET:
            result.append(character)
            continue

        wheel_number = letter_position % wheel_count
        wheel = wheels[wheel_number]
        character = character.upper()

        if not decrypt:
            aligned_index = wheel.index(character)
            output_index = (aligned_index + offset) % 26
            output_character = wheel[output_index]
        else:
            output_index = wheel.index(character)
            aligned_index = (output_index - offset) % 26
            output_character = wheel[aligned_index]

        result.append(output_character)

        steps.append({
            "position": letter_position + 1,
            "wheel": wheel_number + 1,
            "input": character,
            "output": output_character,
            "wheel_alphabet": wheel,
            "offset": offset
        })

        letter_position += 1

    return {
        "result": "".join(result),
        "steps": steps,
        "wheel_count": wheel_count,
        "offset": offset
    }


@app.get("/api/health")
def health():
    return {
        "status": "online",
        "message": "Jefferson Cipher API is running"
    }


@app.post("/api/encrypt")
def encrypt(request: CipherRequest):
    return run_cipher(
        request.text,
        request.wheel_count,
        request.offset
    )


@app.post("/api/decrypt")
def decrypt(request: CipherRequest):
    return run_cipher(
        request.text,
        request.wheel_count,
        request.offset,
        decrypt=True
    )
