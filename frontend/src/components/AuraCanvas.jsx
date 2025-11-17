import React from "react";
import Sketch from "react-p5";

// Persistent visual state (so it doesn't reset on every React render)
let zOff = 0;
let currentHue = 85;      // start roughly between red and green
let currentEnergy = 0.5;  // mid energy

export default function AuraCanvas({ sentiment }) {
    const {
        label = "neutral",
        energy = 0.5,
    } = sentiment || {};

    // Map label -> polarity [0, 1]
    // 0   = fully negative (red side)
    // 0.5 = neutral (middle)
    // 1   = fully positive (green/teal side)
    let polarity;
    if (label === "negative") polarity = 0;
    else if (label === "neutral") polarity = 0.5;
    else polarity = 1; // treat anything else as positive

    const setup = (p5, canvasParentRef) => {
        p5
            .createCanvas(window.innerWidth, window.innerHeight)
            .parent(canvasParentRef);
        p5.noStroke();
        p5.colorMode(p5.HSB, 360, 100, 100, 1);
    };

    const windowResized = (p5) => {
        p5.resizeCanvas(window.innerWidth, window.innerHeight);
    };

    const draw = (p5) => {
        // Target hue based on current sentiment label
        const targetHue = p5.lerp(0, 170, polarity);

        // Smoothly move currentHue towards targetHue
        // Smaller factor = slower, smoother transition
        currentHue = p5.lerp(currentHue, targetHue, 0.03);

        // Smoothly move currentEnergy towards the latest energy
        currentEnergy = p5.lerp(currentEnergy, energy, 0.05);

        const baseBrightness = 20 + currentEnergy * 40;
        const baseAlpha = 0.25 + currentEnergy * 0.25;

        // Very soft trail to make motion feel fluid
        p5.fill(230, 40, 4, 0.12);
        p5.rect(0, 0, p5.width, p5.height);

        const gridSize = 20;
        const noiseScale = 0.004 + currentEnergy * 0.004;
        const step = gridSize - currentEnergy * 8;

        for (let x = 0; x < p5.width; x += step) {
            for (let y = 0; y < p5.height; y += step) {
                const n = p5.noise(x * noiseScale, y * noiseScale, zOff);

                const brightness = baseBrightness + n * 35;
                const alpha = baseAlpha * (0.6 + n * 0.4);
                const size = gridSize * (0.6 + n * 0.9 + currentEnergy * 0.7);

                // Local hue varies around currentHue for richness
                const localHue = currentHue + n * 35 - 18;

                p5.fill((localHue + 360) % 360, 80, brightness, alpha);
                p5.circle(x, y, size);
            }
        }

        // Slightly slower noise evolution for smoothness
        const speed = 0.003 + currentEnergy * 0.01;
        zOff += speed;
    };

    return (
        <div className="aura-canvas-container">
            <Sketch setup={setup} draw={draw} windowResized={windowResized} />
        </div>
    );
}