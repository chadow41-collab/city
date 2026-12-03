"""Reference NPC behavior logic for CITY//AFTERHOURS.

This module documents the NPC behavior model for future server-side or
simulation use. The browser prototype currently runs lightweight NPC
movement directly in src/main.js.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum, auto
from math import hypot
from random import uniform
from typing import Optional


class NPCState(Enum):
    IDLE = auto()
    WANDER = auto()
    TALK = auto()
    REACT = auto()


@dataclass
class Vec2:
    x: float
    z: float

    def distance_to(self, other: "Vec2") -> float:
        return hypot(self.x - other.x, self.z - other.z)


@dataclass
class NPC:
    name: str
    position: Vec2
    destination: Vec2
    walk_speed: float = 1.25
    state: NPCState = NPCState.WANDER
    dialogue: list[str] = field(default_factory=list)
    wait_time: float = 0.0
    alert_radius: float = 5.0

    def update(self, dt: float, player: Vec2) -> None:
        """Advance a basic wander/idle/react state machine."""
        if self.position.distance_to(player) <= self.alert_radius:
            self.state = NPCState.REACT
            return
        if self.state is NPCState.REACT:
            self.state = NPCState.WANDER
        if self.state is NPCState.IDLE:
            self.wait_time -= dt
            if self.wait_time <= 0:
                self.choose_destination()
                self.state = NPCState.WANDER
            return
        dx = self.destination.x - self.position.x
        dz = self.destination.z - self.position.z
        distance = hypot(dx, dz)
        if distance < 0.25:
            self.state = NPCState.IDLE
            self.wait_time = uniform(1.0, 4.0)
            return
        step = min(self.walk_speed * dt, distance)
        self.position.x += dx / distance * step
        self.position.z += dz / distance * step

    def choose_destination(self, radius: float = 18.0) -> None:
        self.destination = Vec2(
            self.position.x + uniform(-radius, radius),
            self.position.z + uniform(-radius, radius),
        )

    def speak(self) -> str:
        if not self.dialogue:
            return f"{self.name} : Salut, belle nuit sur Port Azur."
        return self.dialogue[0]
