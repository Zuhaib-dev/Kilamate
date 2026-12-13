export interface PollutantData {
    pm2_5: number;
    pm10: number;
    o3: number;
    no2: number;
    so2: number;
    co: number;
}

interface AQIBreakpoint {
    low: number;
    high: number;
    aqiLow: number;
    aqiHigh: number;
}

// U.S. EPA AQI breakpoints (May 2026 guidance).
const BREAKPOINTS: Record<keyof PollutantData, AQIBreakpoint[]> = {
    pm2_5: [
        { low: 0, high: 9, aqiLow: 0, aqiHigh: 50 },
        { low: 9.1, high: 35.4, aqiLow: 51, aqiHigh: 100 },
        { low: 35.5, high: 55.4, aqiLow: 101, aqiHigh: 150 },
        { low: 55.5, high: 125.4, aqiLow: 151, aqiHigh: 200 },
        { low: 125.5, high: 225.4, aqiLow: 201, aqiHigh: 300 },
        { low: 225.5, high: 325.4, aqiLow: 301, aqiHigh: 500 },
    ],
    pm10: [
        { low: 0, high: 54, aqiLow: 0, aqiHigh: 50 },
        { low: 55, high: 154, aqiLow: 51, aqiHigh: 100 },
        { low: 155, high: 254, aqiLow: 101, aqiHigh: 150 },
        { low: 255, high: 354, aqiLow: 151, aqiHigh: 200 },
        { low: 355, high: 424, aqiLow: 201, aqiHigh: 300 },
        { low: 425, high: 604, aqiLow: 301, aqiHigh: 500 },
    ],
    o3: [
        { low: 0, high: 54, aqiLow: 0, aqiHigh: 50 },
        { low: 55, high: 70, aqiLow: 51, aqiHigh: 100 },
        { low: 71, high: 85, aqiLow: 101, aqiHigh: 150 },
        { low: 86, high: 105, aqiLow: 151, aqiHigh: 200 },
        { low: 106, high: 200, aqiLow: 201, aqiHigh: 300 },
    ],
    no2: [
        { low: 0, high: 53, aqiLow: 0, aqiHigh: 50 },
        { low: 54, high: 100, aqiLow: 51, aqiHigh: 100 },
        { low: 101, high: 360, aqiLow: 101, aqiHigh: 150 },
        { low: 361, high: 649, aqiLow: 151, aqiHigh: 200 },
        { low: 650, high: 1249, aqiLow: 201, aqiHigh: 300 },
    ],
    so2: [
        { low: 0, high: 35, aqiLow: 0, aqiHigh: 50 },
        { low: 36, high: 75, aqiLow: 51, aqiHigh: 100 },
        { low: 76, high: 185, aqiLow: 101, aqiHigh: 150 },
        { low: 186, high: 304, aqiLow: 151, aqiHigh: 200 },
        { low: 305, high: 604, aqiLow: 201, aqiHigh: 300 },
    ],
    co: [
        { low: 0, high: 4.4, aqiLow: 0, aqiHigh: 50 },
        { low: 4.5, high: 9.4, aqiLow: 51, aqiHigh: 100 },
        { low: 9.5, high: 12.4, aqiLow: 101, aqiHigh: 150 },
        { low: 12.5, high: 15.4, aqiLow: 151, aqiHigh: 200 },
        { low: 15.5, high: 30.4, aqiLow: 201, aqiHigh: 300 },
    ],
};

function calculateIndividualAQI(pollutant: keyof PollutantData, value: number): number {
    const breakpoints = BREAKPOINTS[pollutant];
    if (!breakpoints) return 0;

    const breakpoint = breakpoints.find((bp) => value >= bp.low && value <= bp.high);

    // If value exceeds max defined range, use the max AQI calculation or cap it
    if (!breakpoint) {
        // very simple fallback for extreme values
        return 500;
    }

    const { low, high, aqiLow, aqiHigh } = breakpoint;
    return Math.round(((aqiHigh - aqiLow) / (high - low)) * (value - low) + aqiLow);
}

export function calculateAQI(pollutants: PollutantData): number {
    let maxAQI = 0;
    // OpenWeatherMap concentrations are in μg/m³. Convert gases to the units
    // used by the EPA breakpoints, then truncate to the precision in its
    // May 2026 Technical Assistance Document before looking up a breakpoint.
    (Object.keys(pollutants) as Array<keyof PollutantData>).forEach((key) => {
        let value = pollutants[key];
        if (!Number.isFinite(value)) return;

        if (key === "co") value /= 1145; // μg/m³ to ppm
        else if (key === "no2") value /= 1.88; // μg/m³ to ppb
        else if (key === "so2") value /= 2.62; // μg/m³ to ppb
        else if (key === "o3") value /= 2; // μg/m³ to ppb (1 ppb ≈ 2 μg/m³)

        const decimalPlaces = key === "pm2_5" || key === "co" ? 1 : 0;
        const scale = 10 ** decimalPlaces;
        value = Math.floor(Math.max(0, value) * scale) / scale;

        const aqi = calculateIndividualAQI(key, value);
        if (aqi > maxAQI) {
            maxAQI = aqi;
        }
    });

    return maxAQI;
}

export function getAQIDescription(aqi: number) {
    if (aqi <= 50) {
        return {
            labelKey: "aqi.good",
            color: "text-green-500",
            bg: "bg-green-500",
            descKey: "aqi.goodDesc",
        };
    }
    if (aqi <= 100) {
        return {
            labelKey: "aqi.moderate",
            color: "text-yellow-500",
            bg: "bg-yellow-500",
            descKey: "aqi.moderateDesc",
        };
    }
    if (aqi <= 150) {
        return {
            labelKey: "aqi.unhealthySensitive",
            color: "text-orange-500",
            bg: "bg-orange-500",
            descKey: "aqi.unhealthySensitiveDesc",
        };
    }
    if (aqi <= 200) {
        return {
            labelKey: "aqi.unhealthy",
            color: "text-red-500",
            bg: "bg-red-500",
            descKey: "aqi.unhealthyDesc",
        };
    }
    if (aqi <= 300) {
        return {
            labelKey: "aqi.veryUnhealthy",
            color: "text-purple-500",
            bg: "bg-purple-500",
            descKey: "aqi.veryUnhealthyDesc",
        };
    }
    return {
        labelKey: "aqi.hazardous",
        color: "text-red-900",
        bg: "bg-red-900",
        descKey: "aqi.hazardousDesc",
    };
}

export function getPollutantPercentage(value: number, max: number = 300) {
    // Returns a simplified percentage for progress bars, capped at 100
    const percentage = (value / max) * 100;
    return Math.min(Math.max(percentage, 0), 100);
}
